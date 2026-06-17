/**
    Licensed to the Apache Software Foundation (ASF) under one
    or more contributor license agreements.  See the NOTICE file
    distributed with this work for additional information
    regarding copyright ownership.  The ASF licenses this file
    to you under the Apache License, Version 2.0 (the
    "License"); you may not use this file except in compliance
    with the License.  You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing,
    software distributed under the License is distributed on an
    "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
    KIND, either express or implied.  See the License for the
    specific language governing permissions and limitations
    under the License.
*/

// Wait for the deviceready event before using any of Cordova's device APIs.
// See https://cordova.apache.org/docs/en/latest/cordova/events/events.html#deviceready
document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    // Cordova is now initialized. Have fun!

    console.log('Running cordova-' + cordova.platformId + '@' + cordova.version);
    document.getElementById('deviceready').classList.add('ready');
    initThemeToggle();
}

function applyTheme(theme) {
    // theme: 'dark' or 'light'
    var themeColor = theme === 'dark' ? '#1B1B1B' : '#E4E4E4';

    if (theme === 'dark') {
        document.documentElement.classList.add('dark-theme');
    } else {
        document.documentElement.classList.remove('dark-theme');
    }

    // update theme-color meta for Android/Chrome
    try {
        var metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.setAttribute('content', themeColor);
    } catch (e) { /* ignore */ }

    // update Cordova status bar via modern API if available
    try {
        if (window.statusbar && typeof window.statusbar.setBackgroundColor === 'function') {
            window.statusbar.setBackgroundColor(themeColor);
        } else if (window.StatusBar && typeof window.StatusBar.backgroundColorByHexString === 'function') {
            window.StatusBar.backgroundColorByHexString(themeColor);
        }
    } catch (e) { /* ignore */ }

    // update Apple status bar style
    try {
        var appleMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
        if (appleMeta) appleMeta.setAttribute('content', theme === 'dark' ? 'black-translucent' : 'default');
    } catch (e) { /* ignore */ }

    try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
}

function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;

    // determine initial theme: stored preference or system preference
    var stored = null;
    try { stored = localStorage.getItem('theme'); } catch (e) { stored = null; }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var initial = stored || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);

    function updateButtonText(theme) {
        btn.textContent = theme === 'dark' ? 'Switch to Light' : 'Switch to Dark';
    }

    updateButtonText(initial);

    btn.addEventListener('click', function () {
        var isDark = document.documentElement.classList.contains('dark-theme');
        var next = isDark ? 'light' : 'dark';
        applyTheme(next);
        updateButtonText(next);
    });

    // react to system preference changes if no stored preference
    try {
        if (!stored && window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
                applyTheme(e.matches ? 'dark' : 'light');
                updateButtonText(e.matches ? 'dark' : 'light');
            });
        }
    } catch (e) { /* some browsers use addListener */ }
}
