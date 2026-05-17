import { world, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { setTimeout } from "./timers.js";

const NPC_CONFIG = {
    "kum:jenny": {
        key: "jenny",
        display: "Colette",
        rewardThreshold: 30,
        essenceItem: "kum:essence_colette",
        buff: { effect: "strength", duration: 15, amplifier: 1 },
        eventThresholds: [
            { count: 500, chance: 70 },
            { count: 400, chance: 50 },
            { count: 300, chance: 30 },
            { count: 200, chance: 15 },
            { count: 100, chance: 5 }
        ]
    },
    "kum:ellie": {
        key: "ellie",
        display: "Ellie",
        rewardThreshold: 20,
        essenceItem: "kum:essence_ellie",
        buff: { effect: "regeneration", duration: 15, amplifier: 1 },
        eventThresholds: [
            { count: 500, chance: 70 },
            { count: 400, chance: 50 },
            { count: 300, chance: 30 },
            { count: 200, chance: 15 },
            { count: 100, chance: 5 }
        ]
    },
    "kum:luna": {
        key: "luna",
        display: "Luna",
        rewardThreshold: 10,
        essenceItem: "kum:essence_luna",
        buff: { effect: "speed", duration: 15, amplifier: 1 },
        eventThresholds: [
            { count: 500, chance: 70 },
            { count: 400, chance: 50 },
            { count: 300, chance: 30 },
            { count: 200, chance: 15 },
            { count: 100, chance: 5 }
        ]
    },
    "kum:slime_girl": {
        key: "slime",
        display: "Slime",
        rewardThreshold: 9,
        essenceItem: "kum:essence_slime",
        buff: { effect: "jump_boost", duration: 15, amplifier: 1 },
        eventThresholds: [
            { count: 500, chance: 70 },
            { count: 400, chance: 50 },
            { count: 300, chance: 30 },
            { count: 200, chance: 15 },
            { count: 100, chance: 5 }
        ]
    }
};

const DIALOGUE = {
    jenny: {
        idle: [
            "Colette tě pozoruje s jemným úsměvem.",
            "Colette ti kývne hlavou, jako by něco plánovala."
        ],
        interaction_start: [
            "Ahoj miláčku, jsi připraven?",
            "Dneska budeš mít se mnou speciální čas."
        ],
        reaction: [
            "Colette se ještě více nakloní blíž.",
            "Colette ti věnuje šibalský úsměv."
        ],
        rare: [
            "Colette vyskočí radostí.",
            "Colette ti pošeptá, že tě má ráda víc než včera."
        ],
        event: [
            "Colette najednou změní výraz a přichází něco výjimečného.",
            "Colette vstupuje do speciálního stavu, vše se mění..."
        ]
    },
    ellie: {
        idle: [
            "Ellie si tě všimne a zatřepe ocasem.",
            "Ellie se usmívá jako roztomilá parťačka."
        ],
        interaction_start: [
            "Hehe, co bude dneska dál?",
            "Pojď blíž, mám pro tebe něco zvláštního."
        ],
        reaction: [
            "Ellie se rozesměje a protáhne se.",
            "Ellie se na tebe zadívá s touhou v očích."
        ],
        rare: [
            "Ellie zvedne obočí a usrkne trochu dobrot.",
            "Ellie promluví tiše: 'Ty jsi moje oblíbená oběť.'"
        ],
        event: [
            "Ellie se ponoří do divoké nálady!",
            "Speciální náboj cítíš ve vzduchu kolem Ellie."
        ]
    },
    luna: {
        idle: [
            "Luna se protáhne a zamžourá.",
            "Luna ti přitaká očima."
        ],
        interaction_start: [
            "Nyaa~ přidej se ke mně.",
            "Luna je připravená na speciální hru."
        ],
        reaction: [
            "Luna ti vykoukne ze stínu a zazubí se.",
            "Luna je teď ještě více roztomilá a tajemná."
        ],
        rare: [
            "Luna zavrní a přiblíží se blíž.",
            "Luna s tebou sdílí vzácný okamžik."
        ],
        event: [
            "Luna se změní ve svojí divokou podobu!",
            "Něco magického probíhá v Luně..."
        ]
    },
    slime: {
        idle: [
            "Slizová dívka se rozechvěje radostí.",
            "Slime se ti přibližuje s jemným bubláním."
        ],
        interaction_start: [
            "Vše se mění, když mě hladíš...",
            "Slime tě zkoumá svým sladkým pohledem."
        ],
        reaction: [
            "Slime ti posílá jiskřivý pohled.",
            "Slime se odráží a chvěje se blahem."
        ],
        rare: [
            "Slime vybuchne drobnými bublinkami.",
            "Speciální slizový okamžik se blíží."
        ],
        event: [
            "Slime se otevírá do skutečně divoké formy!",
            "Něco podivně sladkého se děje se slime postavou..."
        ]
    }
};

const SCOREBOARD_OBJECTIVES = [
    "interaction_jenny_seg",
    "interaction_jenny_total",
    "bond_jenny",
    "interaction_ellie_seg",
    "interaction_ellie_total",
    "bond_ellie",
    "interaction_luna_seg",
    "interaction_luna_total",
    "bond_luna",
    "interaction_slime_seg",
    "interaction_slime_total",
    "bond_slime",
    "global_player_counter",
    "corruption_level",
    "event_roll"
];

function chooseRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function distanceSquared(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return dx * dx + dy * dy + dz * dz;
}

function getNearbyPlayers(entity, radius) {
    const players = [];
    const origin = entity.location;
    for (const player of world.getPlayers()) {
        if (player.dimension.id !== entity.dimension.id) continue;
        const dist2 = distanceSquared(origin, player.location);
        if (dist2 <= radius * radius) players.push(player);
    }
    return players;
}

function getNearestPlayer(entity, radius = 3) {
    const nearby = getNearbyPlayers(entity, radius);
    if (!nearby.length) return null;
    nearby.sort((a, b) => distanceSquared(entity.location, a.location) - distanceSquared(entity.location, b.location));
    return nearby[0];
}

function sendDialog(player, lines) {
    const message = chooseRandom(lines);
    player.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§d${message}"}]}`);
}

function ensureScoreboards(player) {
    for (const objective of SCOREBOARD_OBJECTIVES) {
        player.runCommandAsync(`scoreboard objectives add ${objective} dummy`).catch(() => {});
    }
}

function ensurePlayerScoreboards() {
    for (const player of world.getPlayers()) {
        ensureScoreboards(player);
    }
}

async function processNpcInteraction(entity, player, config) {
    if (!config) return;
    await entity.runCommandAsync(`scoreboard players add @s interaction_${config.key}_seg 1`).catch(() => {});
    await entity.runCommandAsync(`scoreboard players add @s interaction_${config.key}_total 1`).catch(() => {});
    await player.runCommandAsync(`scoreboard players add @s global_player_counter 1`).catch(() => {});
    sendDialog(player, DIALOGUE[config.key].reaction);
    await maybeReward(entity, player, config);
    await maybeEvent(entity, player, config);
    await maybeAttraction(entity, player, config);
    maybeGroupTeleport(entity, player);
}

async function maybeReward(entity, player, config) {
    const rewardCheck = await entity.runCommandAsync(`execute if score @s interaction_${config.key}_seg matches ${config.rewardThreshold} run scoreboard players set @s interaction_${config.key}_seg 0`);
    if (rewardCheck?.statusCode > 0) {
        await player.runCommandAsync(`give @s ${config.essenceItem} 1`).catch(() => {});
        await player.runCommandAsync(`effect @s ${config.buff.effect} ${config.buff.duration} ${config.buff.amplifier} true`).catch(() => {});
        await entity.runCommandAsync(`particle minecraft:happy_villager_particle ~ ~1 ~ 0.4 0.4 0.4 0 12`).catch(() => {});
        await entity.runCommandAsync(`scoreboard players add @s bond_${config.key} 1`).catch(() => {});
        player.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§aZískal(a) jsi Essence Item: ${config.display}!"}]}`);
    }
}

async function maybeEvent(entity, player, config) {
    for (const threshold of config.eventThresholds) {
        const trigger = await entity.runCommandAsync(`execute if score @s interaction_${config.key}_total matches ${threshold.count} run scoreboard players random @s event_roll 0 99`);
        if (!(trigger?.statusCode > 0)) continue;
        const chanceTest = await entity.runCommandAsync(`execute if score @s event_roll matches 0..${threshold.chance - 1} run tag @s add ${config.key}_event`);
        if (chanceTest?.statusCode > 0) {
            await entity.runCommandAsync(`tag @s remove ${config.key}_event`).catch(() => {});
            await triggerEvent(entity, player, config, threshold.count);
        }
        break;
    }
}

async function triggerEvent(entity, player, config, threshold) {
    sendDialog(player, DIALOGUE[config.key].event);
    await entity.runCommandAsync(`particle minecraft:ash ~ ~1 ~ 0.5 0.5 0.5 0 20`).catch(() => {});
    if (!player.hasTag("safe0")) {
        await player.runCommandAsync(`effect @s nausea 8 1 true`).catch(() => {});
        player.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§4EVENT! Corruption level se zvýšila."}]}`);
    }
    else {
        player.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§aJsi chráněný tagem safe0 a negativní event tě nezasáhl."}]}`);
    }
    await player.runCommandAsync(`scoreboard players add @s corruption_level 1`).catch(() => {});
    if (threshold >= 500) {
        await entity.runCommandAsync(`tag @s add attraction_mode`).catch(() => {});
        await entity.runCommandAsync(`tp @s @p[r=20]`).catch(() => {});
        player.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§6Attraction mode aktivován! NPC se přibližují."}]}`);
        await entity.runCommandAsync(`summon ${entity.typeId} ^1 ^ ^1`).catch(() => {});
    }
}

async function maybeAttraction(entity, player, config) {
    const attraction = await entity.runCommandAsync(`execute if score @s interaction_${config.key}_total matches 500..500 run tag @s add ${config.key}_attraction`);
    if (attraction?.statusCode > 0) {
        await entity.runCommandAsync(`tag @s remove ${config.key}_attraction`).catch(() => {});
        await entity.runCommandAsync(`tp @s @p[r=20]`).catch(() => {});
        entity.runCommandAsync(`particle minecraft:heart_particle ~ ~1 ~ 0.5 0.5 0.5 0 10`);
    }
}

function maybeGroupTeleport(entity, player) {
    const others = getNearbyPlayers(entity, 10).filter(p => p !== player);
    if (!others.length) return;
    const eventX = Math.floor(entity.location.x + 1);
    const eventY = Math.floor(entity.location.y);
    const eventZ = Math.floor(entity.location.z + 1);
    for (const other of others) {
        other.runCommandAsync(`tp @s ${eventX} ${eventY} ${eventZ}`).catch(() => {});
        other.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§eByl(a) jsi teleportován(a) do sdílené zóny události."}]}`);
    }
    player.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§eSpoluhráči byli synchronizováni do stejné zóny události."}]}`);
}

world.afterEvents.playerSpawn.subscribe((event) => {
    const { initialSpawn, player } = event;
    ensureScoreboards(player);
    if (!initialSpawn) return;
    if (player.hasTag('firsttimekum')) return;
    player.runCommandAsync("scoreboard objectives add frtp dummy").catch(() => {});
    player.runCommandAsync("title @a title §4ПОРНО-АДДОН СКАЧАН С ТГК @SNEYPMC").catch(() => {});
    player.sendMessage("§4System > АДДОН НА ПОРНО СКАЧАН С ТГК @SNEYPMC");
    player.runCommandAsync("tag @s add firsttimekum").catch(() => {});
});

world.afterEvents.entityDie.subscribe((eventData) => {
    const entity = eventData.deadEntity;
    if (["kum:jenny", "kum:ellie", "kum:bia", "kum:luna", "kum:slime_girl"].includes(entity.typeId) && entity.hasTag("1tp")) {
        entity.runCommandAsync("inputpermission set @p[r=3] movement enabled").catch(() => {});
    }
});

ensurePlayerScoreboards();

system.runInterval(async () => {
    const dimension = world.getDimension('overworld');
    for (const entity of dimension.getEntities()) {
        try {
            if (entity.hasTag('luna_pat')) {
                entity.removeTag('luna_pat');
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§9huh~?"}]}`);
                }, 10);
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§9nya~"}]}`);
                }, 10);
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§9Hehehe~"}]}`);
                }, 10);
            }
            if (entity.hasTag('payment')) {
                entity.removeTag('payment');
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§9huh~?"}]}`);
                }, 10);
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§9nyyyaaaa~ :D"}]}`);
                }, 10);
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§9tankuuuu owowowo"}]}`);
                }, 10);
            }
            for (const npcId of Object.keys(NPC_CONFIG)) {
                const config = NPC_CONFIG[npcId];
                const tagName = `${config.key}_interacted`;
                if (entity.typeId === npcId && entity.hasTag(tagName)) {
                    entity.removeTag(tagName);
                    const player = getNearestPlayer(entity, 3);
                    if (player) {
                        await processNpcInteraction(entity, player, config);
                    }
                }
            }
            const luna_form = new ActionFormData()
                .title('Luna')
                .button('Sx')
                .button('Touch B°°bs')
                .button('Pat');
            if (entity.hasTag('luna_form')) {
                entity.removeTag('luna_form');
                luna_form.show(entity).then(result => {
                    const l = result.selection;
                    if (l == 0) {
                        entity.runCommandAsync(`playanimation @s animation.cowgirl_humanoid.luna_sx`);
                        entity.runCommandAsync(`event entity @e[type=kum:luna,r=2,c=1] kum:luna_sx`);
                    }
                    else if (l == 1) {
                        entity.runCommandAsync(`playanimation @s animation.cowgirl_humanoid.luna_touch`);
                        entity.runCommandAsync(`event entity @e[type=kum:luna,r=2,c=1] kum:luna_touch`);
                    }
                    else if (l == 2) {
                        entity.runCommandAsync(`playanimation @s animation.cowgirl_humanoid.luna_pat`);
                        entity.runCommandAsync(`event entity @e[type=kum:luna,r=2,c=1] kum:pat`);
                    }
                    else {
                        entity.runCommandAsync(`event entity @e[type=kum:luna,r=2,c=1] kum:spawn`);
                    }
                });
            }
            if (entity.hasTag('dialogue_ellie')) {
                entity.removeTag('dialogue_ellie');
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§cHey!"}]}`);
                }, 10);
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§cMommy is horny"}]}`);
                }, 10);
                setTimeout(() => {
                    entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§cSo... what am I gonna do with you now, darling~ ?"}]}`);
                }, 10);
            }
            const bia_form2 = new ActionFormData()
                .title('Bia')
                .button('An4l');
            if (entity.typeId == 'minecraft:player' && entity.hasTag('bia_form2')) {
                entity.removeTag('bia_form2');
                bia_form2.show(entity).then(result => {
                    const x = result.selection;
                    if (x == 0) {
                        entity.runCommandAsync(`playanimation @s animation.bia_sx_humanoid.new`);
                        entity.runCommandAsync(`event entity @e[type=kum:bia,r=2,c=1] kum:bia_sx`);
                    }
                    else {
                        entity.addTag('bia_form2');
                    }
                });
            }
            const bia_form = new ActionFormData()
                .title('Bia')
                .button('Pat')
                .button('Talk');
            if (entity.typeId == 'minecraft:player' && entity.hasTag('bia_form')) {
                entity.removeTag('bia_form');
                bia_form.show(entity).then(result => {
                    const z = result.selection;
                    if (z == 0) {
                        entity.runCommandAsync(`playanimation @s animation.pat_humanoid.new`);
                        entity.runCommandAsync(`event entity @e[type=kum:bia,r=2,c=1] kum:pat`);
                    }
                    else if (z == 1) {
                        entity.runCommandAsync(`event entity @e[type=kum:bia,r=2,c=1] kum:talk`);
                        setTimeout(() => {
                            entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§bHeyaaa~"}]}`);
                        }, 10);
                        setTimeout(() => {
                            entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§bI am hornyyyyy~"}]}`);
                        }, 10);
                        setTimeout(() => {
                            entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§bSo..."}]}`);
                        }, 10);
                        setTimeout(() => {
                            entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§bAre we gonna have some fun nyaa?"}]}`);
                        }, 10);
                    }
                    else {
                        entity.runCommandAsync(`event entity @e[type=kum:bia,r=2,c=1] kum:normal`);
                        entity.runCommandAsync(`effect @e[type=kum:bia,r=2,c=1] clear`);
                    }
                });
            }
            const ellie_form = new ActionFormData()
                .title('Ellie')
                .button('Cowgirl')
                .button('Missionary');
            if (entity.typeId == 'minecraft:player' && entity.hasTag('ellie_form')) {
                entity.removeTag('ellie_form');
                ellie_form.show(entity).then(result => {
                    const s = result.selection;
                    if (s == 0) {
                        entity.runCommandAsync(`playanimation @s animation.cowgirl_humanoid.new cowgirl 10000000000`);
                        entity.runCommandAsync(`event entity @e[type=kum:ellie,r=2,c=1] kum:cowgirl`);
                        setTimeout(() => {
                            entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§cGood boy... hehe... goodd~"}]}`);
                        }, 10);
                    }
                    else if (s == 1) {
                        entity.runCommandAsync(`playanimation @s animation.missionary_humanoid.new`);
                        entity.runCommandAsync(`event entity @e[type=kum:ellie,r=2,c=1] kum:missionary`);
                        setTimeout(() => {
                            entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§cGood boy... hehe... goodd"}]}`);
                        }, 10);
                    }
                    else {
                        entity.runCommandAsync(`event entity @e[type=kum:ellie,r=2,c=1] kum:normal`);
                        entity.runCommandAsync(`tellraw @s {"rawtext":[{"text":"§cWell, you miss it honey."}]}`);
                    }
                });
            }
            const newForm = new ActionFormData()
                .title('Jenny')
                .button('Bl0w-J0b')
                .button('Sex')
                .button('B00b-Jb')
                .button('Follow Me')
                .button('Stop Follow Me');
            if (entity.typeId == 'minecraft:player' && entity.hasTag('jenny_owner')) {
                entity.removeTag('jenny_owner');
                newForm.show(entity).then(result => {
                    const r = result.selection;
                    if (r == 0) {
                        entity.addTag(`jenny_action`);
                        entity.runCommandAsync(`event entity @e[type=kum:jenny,r=2,c=1] kum:sck`);
                    }
                    else if (r == 1) {
                        entity.addTag(`jenny_action`);
                        entity.runCommandAsync(`event entity @e[type=kum:jenny,r=2,c=1] kum:search`);
                    }
                    else if (r == 2) {
                        entity.addTag(`jenny_action`);
                        entity.runCommandAsync(`event entity @e[type=kum:jenny,r=2,c=1] kum:bb_job`);
                    }
                    else if (r == 3) {
                        entity.runCommandAsync(`event entity @e[type=kum:jenny,r=2,c=1] kum:follow`);
                    }
                    else if (r == 4) {
                        entity.runCommandAsync(`event entity @e[type=kum:jenny,r=2,c=1] kum:no_follow`);
                    }
                });
            }
        }
        catch (e) {
            console.warn("error executing command for entity " + (entity.id || entity.typeId) + " Error:" + e);
        }
    }
}, 2);
