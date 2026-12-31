// Plasma runs this when the user selects "Desktop and window layout".
function configure(widget, group, values) {
    widget.currentConfigGroup = [group];
    for (var key in values) {
        widget.writeConfig(key, values[key]);
    }
}

function writeSettings(file, settings) {
    for (var group in settings) {
        var config = new ConfigFile(file, group);
        for (var key in settings[group]) {
            config.writeEntry(key, settings[group][key]);
        }
    }
}

var data = userDataPath("data");
var theme = data + "/plasma/look-and-feel/StoneRevamped/contents";
var personalSlides = data + "/stone/slideshow";
var bundledSlides = theme + "/slideshow";
var slidePaths = [];
if (fileExists(personalSlides)) {
    slidePaths.push(personalSlides);
}
// An actual image with a recognized name opts into a personal-only rotation.
var personalOnly = fileExists(personalSlides + "/00 - Stone - Original.png") ||
    fileExists(personalSlides + "/Stone - personal anchor.png") ||
    fileExists(personalSlides + "/Stone - personal anchor.jpg") ||
    fileExists(personalSlides + "/Stone - personal anchor.jpeg") ||
    fileExists(personalSlides + "/Stone - personal anchor.webp");
if (fileExists(bundledSlides) && !personalOnly) {
    slidePaths.push(bundledSlides);
}
var hasSlides = slidePaths.length > 0;
var fallback = theme + "/splash/images/background.jpg";

function fileUrl(path) {
    return "file://" + path.split("/").map(encodeURIComponent).join("/");
}

var lockImage = bundledSlides + "/00 - Stone - Original.png";
if (fileExists(lockImage)) {
    var lockConfig = new ConfigFile("kscreenlockerrc", "Greeter");
    lockConfig.writeEntry("WallpaperPlugin", "org.kde.image");
    var lockWallpaper = new ConfigFile(lockConfig, "Wallpaper");
    var lockPlugin = new ConfigFile(lockWallpaper, "org.kde.image");
    var lockGeneral = new ConfigFile(lockPlugin, "General");
    lockGeneral.writeEntry("Image", fileUrl(lockImage));
    lockGeneral.writeEntry("PreviewImage", "null");
}

// Plasma ignores these files in contents/defaults, so they are written here.
writeSettings("darklyrc", {
    Common: {BlurTransparentTitleBar: true},
    Style: {
        DolphinSidebarOpacity: 60, DolphinViewOpacity: 100, DolphinAltRowOpacity: 100,
        MenuOpacity: 90, MenuBarOpacity: 90, ToolBarOpacity: 100, TabBarOpacity: 100,
        TransparentDolphinView: false, OpaqueInactiveWindows: false,
        NewDolphinSelectionStyle: true
    }
});
writeSettings("kwinrc", {
    "org.kde.kdecoration2": {BorderSizeAuto: false},
    Plugins: {translucencyEnabled: true, blurEnabled: true},
    "Effect-Blur": {BlurStrength: 6, NoiseStrength: 0},
    "Effect-translucency": {
        MoveResize: 75, Dialogs: 90, Inactive: 100, ComboboxPopups: 90, Menus: 90,
        ExcludeFullScreen: true, IndividualMenuConfig: false
    }
});

// Konsole only reads schemes and profiles from its own data folder. Both are
// plain settings files; the picture itself stays inside this package.
var konsoleScheme = theme + "/konsole/StoneImage.colorscheme";
if (fileExists(konsoleScheme)) {
    var scheme = {General: {Wallpaper: theme + "/slideshow/19 - Wuthering Waves - Scarlet Parasol.png"}};
    ["Blur", "Description", "Opacity", "WallpaperFlipType", "WallpaperOpacity",
     "WallpaperScalingType"].forEach(function (key) {
        scheme.General[key] = new ConfigFile(konsoleScheme, "General").readEntry(key);
    });
    ["Background", "Foreground", "Color0", "Color1", "Color2", "Color3", "Color4",
     "Color5", "Color6", "Color7"].forEach(function (name) {
        ["", "Faint", "Intense"].forEach(function (variant) {
            var group = name + variant;
            scheme[group] = {Color: new ConfigFile(konsoleScheme, group).readEntry("Color")};
        });
    });
    writeSettings(data + "/konsole/StoneImage.colorscheme", scheme);
    writeSettings(data + "/konsole/StoneImage.profile", {
        Appearance: {ColorScheme: "StoneImage"},
        General: {Name: "StoneImage", Parent: "FALLBACK/"}
    });
    writeSettings("konsolerc", {"Desktop Entry": {DefaultProfile: "StoneImage.profile"}});
}

var screens = desktopsForActivity(currentActivity());
for (var i = 0; i < screens.length; ++i) {
    var desktop = screens[i];
    desktop.wallpaperPlugin = hasSlides ? "org.kde.slideshow" : "org.kde.image";
    desktop.currentConfigGroup = ["Wallpaper", desktop.wallpaperPlugin, "General"];
    if (hasSlides) {
        // SlidePaths is a list of local paths, not file URLs.
        desktop.writeConfig("SlidePaths", slidePaths);
        desktop.writeConfig("SlideInterval", 900);
        desktop.writeConfig("SlideshowMode", 0); // Random
    } else {
        desktop.writeConfig("Image", fileUrl(fallback));
    }
}

var panel = new Panel;
panel.location = "bottom";
panel.floating = false;
panel.height = 2 * Math.ceil(gridUnit * 1.25);

var launcher = panel.addWidget("org.kde.plasma.kickoff");
launcher.globalShortcut = "Alt+F1";
configure(launcher, "General", {icon: fileUrl(theme + "/layouts/stone.svg")});
panel.addWidget("org.kde.plasma.panelspacer");
configure(panel.addWidget("org.kde.plasma.icontasks"), "General", {
    launchers: ["applications:systemsettings.desktop", "applications:org.kde.konsole.desktop",
                "preferred://filemanager", "preferred://browser"]
});
panel.addWidget("org.kde.plasma.panelspacer");
panel.addWidget("org.kde.plasma.systemtray");
configure(panel.addWidget("org.kde.plasma.digitalclock"), "Appearance", {
    showDate: true, autoFontAndSize: false, fontSize: 11,
    fontFamily: "Noto Sans", fontStyleName: "Medium", fontWeight: 500,
    enabledCalendarPlugins: ["astronomicalevents", "holidaysevents"]
});
panel.addWidget("org.kde.plasma.showdesktop");

// Use screen-local coordinates. Only the primary display gets the widget column.
var primary = desktopForScreen(0);
var bounds = screenGeometry(0);
function place(plugin, x, y, w, h) {
    return primary.addWidget(plugin, Math.round(x * bounds.width), Math.round(y * bounds.height),
                             Math.round(w * bounds.width), Math.round(h * bounds.height));
}

function card(plugin, x, y, w, h) {
    var widget = place(plugin, x, y, w, h);
    widget.userBackgroundHints = "TranslucentBackground";
    return widget;
}

if (knownWidgetTypes.indexOf("org.kde.plasma.weather") !== -1) {
    configure(card("org.kde.plasma.weather", 0.79375, 0.177778, 0.19375, 0.244444), "WeatherStation", {
        provider: "bbcukmet", placeInfo: "Dublin|2964574", placeDisplayName: "Dublin"
    });
}
card("org.kde.plasma.systemmonitor.memory", 0.79375, 0.422222, 0.09375, 0.166667);
card("org.kde.plasma.systemmonitor.cpu", 0.89375, 0.422222, 0.09375, 0.166667);
if (knownWidgetTypes.indexOf("org.kde.plasma.mediacontroller") !== -1) {
    card("org.kde.plasma.mediacontroller", 0.79375, 0.588889, 0.19375, 0.088889);
} else {
    print("Stone: Media Player widget is not installed.");
}
if (knownWidgetTypes.indexOf("luisbocanegra.audio.visualizer") !== -1) {
    configure(place("luisbocanegra.audio.visualizer", 0.80, 0.677778, 0.18125, 0.088889), "General", {
        framerate: 60, visualizerStyle: 0, barWidth: 2, barGap: 2,
        blockHeight: 3, blockSpacing: 3, orientation: 0,
        roundedBars: true, centeredBars: false, desktopWidgetBg: 4, hideWhenIdle: true,
        hideToolTip: true, disableLeftClick: true,
        inputMethod: "pulse", inputSource: "auto", outputChannels: "stereo", reverse: true,
        lowerCutoffFreq: 30, higherCutoffFreq: 1000, noiseReduction: 70,
        autoSensitivity: 1, sensitivityEnabled: false, sensitivity: 100,
        monstercat: false, waves: false,
        barColors: JSON.stringify({
            sourceType: 2, custom: "#e8be7d", alpha: 0.95,
            list: ["#b88950", "#e8be7d", "#f6e3bf", "#e8be7d", "#b88950"],
            smoothGradient: true, colorsOrientation: 0, enabled: false,
            lightness: 0.5, saturation: 0.5, systemColor: "highlightColor", systemColorSet: "Window",
            reverseList: false, followColor: 0, saturationEnabled: false, lightnessEnabled: false,
            image: {source: "", fillMode: 2}, hueStart: 0, hueEnd: 360
        }),
        pauseOnFullScreenWindow: true, _stopCava: false
    });
} else {
    print("Stone: Plasma Audio Visualizer is not installed; skipping spectrum.");
}
