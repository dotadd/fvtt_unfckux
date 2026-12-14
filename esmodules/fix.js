const cssData = `
.fa-spin {
	animation-name: unset;
	animation-delay: unset;
	animation-direction: unset;
	animation-duration: unset;
	animation-iteration-count: unset;
	animation-timing-function: unset;
}

#pause.paused {
    animation: none;
}

#sidebar li:has([data-tab="cards"]){display:none;}
#sidebar li:has([data-tab="tables"]){display:none;}

#token-hud .status-effects {
    --effect-size: 50px;
}

#chat-message .menu-container {display:none;}

.theme-dark {
    --color-cool-5-25: rgba(11, 10, 19, 1);
    --color-cool-5-50: rgba(11, 10, 19, 1);
    --color-cool-5-75: rgba(11, 10, 19, 1);
    --color-cool-5-90: rgba(11, 10, 19, 1);
    --color-level-error-bg: rgba(105, 0, 8, 1);
    --color-level-info-bg: rgba(47, 80, 132, 1);
    --color-level-success-bg: rgba(26, 107, 34, 1);
    --color-level-warning-bg: rgba(214, 150, 0, 1);
}
`;


async function fixGlobalSettings() {
    if (!game.user.isGM) {
        console.log("Not attempting to set up world settings, as you are not a GM.");
        return;
    }

    console.log("Setting up world settings");

    let perms = game.settings.get("core", "permissions");
    perms.SHOW_CURSOR = [];
    await game.settings.set("core", "permissions", perms);

    let overrides = game.settings.get("core","prototypeTokenOverrides");
    overrides.base.displayBars = 20;
    overrides.base.displayName = 30;
    overrides.base.turnMarker.animation = null;
    await game.settings.set("core","prototypeTokenOverrides", overrides);

    let combat_tracker = game.settings.get("core","combatTrackerConfig");
    combat_tracker.turnMarker.animation = null;
    await game.settings.set("core","combatTrackerConfig", combat_tracker);
    
    await game.settings.set("core","tokenAutoRotate", false);

    await game.settings.set("core","tokenDragPreview", false);

    await game.settings.set("pf2e","minimumRulesUI", 2);

    // module settings below
    if (game.modules.get("pf2e-tokens-characters")?.active) {
        await game.settings.set("pf2e-tokens-characters","galleryAccess", "USER.RolePlayer");
    }

    if (game.modules.get("pf2e-see-simple-scale-statistics")?.active) {
        await game.settings.set("pf2e-see-simple-scale-statistics","toggle-on", true);
    }

    if (game.modules.get("pf2e-toolbelt")?.active) {
        await game.settings.set("pf2e-toolbelt","betterMovement.teleport", false);
        // TODO: ADD KEYBIND
    }

    if (game.modules.get("xdy-pf2e-workbench")?.active) {
        await game.settings.set("xdy-pf2e-workbench","pauseImageNoSpin", true);
        await game.settings.set("xdy-pf2e-workbench","decreaseFrightenedConditionEachTurn", true);
        await game.settings.set("xdy-pf2e-workbench","applyPersistentDamage", true);
        await game.settings.set("xdy-pf2e-workbench","applyPersistentDamageRecoveryRoll", true);
        await game.settings.set("xdy-pf2e-workbench","decreaseFrightenedConditionEachTurn", true);
    }
}

async function fixUserSettings() {
    console.log("Setting up user settings");

    let ui_config = game.settings.get("core","uiConfig");
    ui_config.chatNotifications = "pip";
    ui_config.fade.opacity = 1;
    await game.settings.set("core","uiConfig", ui_config);

    await game.settings.set("core","unconstrainedMovement", true);

    // module settings below
    if (game.modules.get("classic-ui")?.active) {
        await game.settings.set("classic-ui","tabs-on-top", false);
    }

    if (game.modules.get("pf2e-hud")?.active) {
        await game.settings.set("pf2e-hud","time.enabled", false);
        await game.settings.set("pf2e-hud","token.activation", "disabled");
    }

    if (game.modules.get("pf2e-toolbelt")?.active) {
        await game.settings.set("pf2e-toolbelt","betterMovement.history", true);
    }

    if (game.modules.get("custom-css")?.active) {
        await game.settings.set("custom-css","userStylesheet", cssData);
    }
}

Hooks.on("setup", () => {
    const tabs = [
        {"name": "chat", "editable": []},
        {"name": "combat", "editable": []},
        {"name": "scenes", "editable": [{"modifiers": ["Control"], "key": "Digit3"}]},
        {"name": "placeables", "editable": []},
        {"name": "actors", "editable": [{"modifiers": ["Control"], "key": "Digit1"}]},
        {"name": "items", "editable": [{"modifiers": ["Control"], "key": "Digit2"}]},
        {"name": "journal", "editable": [{"modifiers": ["Control"], "key": "Digit4"}]},
        {"name": "macros", "editable": []},
        {"name": "playlists", "editable": []},
        {"name": "compendium", "editable": [{"modifiers": ["Control"], "key": "Digit5"}]},
        {"name": "settings", "editable": []},
    ]

    tabs.forEach( (tab) => {
        game.keybindings.register("fvtt_unfckux", `tab-${tab.name}`, {
            name: `Open ${tab.name} tab`,
            hint: `Switch the right-hand sidebar to the ${tab.name} tab`,
            editable: tab.editable,
            onDown: async () => {
                await foundry.ui.sidebar.changeTab(tab.name, "primary");
                return true;
            },
        });
    });
});


Hooks.once("init", () => {
    const mod = game.modules.get("fvtt_unfckux");
    mod.api = {
        fixGlobalSettings,
        fixUserSettings,
    };

    game.issues._detectUsabilityIssues = () => {};
});

Hooks.on("preCreateScene", (document, data, options, userId) => {
    const levelId = document.levels.sorted[0]._id;
    document.updateSource({padding: 0.0, levels: [{ _id: levelId, background: { color: "#000000"}}]});
});

// cleaner, but doesn't work
//Hooks.on("preCreateScene", (document, data, options, userId) => {
//    let lvls = document.levels;
//    lvls.forEach((item) => {
//        item.background.color = "#000000";
//    });
//    document.updateSource({padding: 0.0, levels: lvls});
//});

// Jank. Unpack when needed.
//Hooks.on("configureCanvasEnvironment", (config) => {
//    config.backgroundColor = 0xFFFFFF;
//});

Hooks.on("preCreateLevel", (document, data, options, userId) => {
    document.updateSource({"background.color": "#000000"});
});
