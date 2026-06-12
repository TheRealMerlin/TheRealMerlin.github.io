// Initialize charms
var blades = [];
var debuffs = [];
var blade_btns = [];
var debuff_btns = [];

// Initialize wards
var traps = [];
var shields = [];
var trap_btns = [];
var shield_btns = [];

// Initialize pierces
var pierces = [];
var pierce_btns = [];

// Initialize type of damage
var reg = true;

function getValidInt(name) {
    if(name == "") {
        return 0;
    }
    return parseInt(name)
}

function getValidFloat(name) {
    if(name == "") {
        return 1;
    }
    return parseFloat(name);
}

function calc_damage() {
    /* 
    Calculate Damage via the following order:
        1) Card Damage
        2) Gear %
        3) Gear +
        4) Personal Aura
        5) Charms
        6) Global Aura
        7) Wards
        8) Enemy Aura
        9) Critical
    */

    // Get base school boost % and +
    var school_boost_per = document.getElementById("school_boost_per").value / 100 + 1;
    var school_boost = document.getElementById("school_boost").value;
    school_boost = getValidInt(school_boost);

    // Get total pierce
    var pierce = document.getElementById("pierce_input").value;
    pierce = getValidInt(pierce)
    for(let i = 0; i < pierces.length; i++) {
        pierce += parseInt(pierces[i]);
    }

    // Get enemy stats
    var crit_boost = document.getElementById("crit_boost").value;
    crit_boost = getValidFloat(crit_boost);
    var enemy_res = document.getElementById("enemy_res_input").value;
    enemy_res = getValidInt(enemy_res);

    // Get card damage
    var damage = 0;
    if(reg) {
        damage = document.getElementById("damage").value;
    }else {
        var enchant_damage = document.getElementById("enchant_damage").value;
        enchant_damage = getValidInt(enchant_damage);
        var pip_damage = document.getElementById("pip_damage").value;
        pip_damage = getValidInt(pip_damage);
        var pips = document.getElementById("pip_num").value;
        pips = getValidInt(pips);
        damage = pips * pip_damage + enchant_damage;
    }
    
    // Get auras
    var global_aura = document.getElementById("global_aura").value / 100 + 1;
    var personal_aura = document.getElementById("personal_aura").value / 100 + 1;
    var enemy_aura = document.getElementById("enemy_aura").value;
    enemy_aura = getValidInt(enemy_aura);

    // Calculate raw damage from wizard gear
    var base_damage = Math.trunc(damage * school_boost_per) + school_boost;
    // Personal Aura
    base_damage = Math.trunc(base_damage * personal_aura)
    // Charms
    for(let i = 0; i < blades.length; i++) {
        base_damage = Math.trunc(base_damage * (1 + blades[i] / 100));
    }
    for(let i = 0; i < debuffs.length; i++) {
        base_damage = Math.trunc(base_damage * (1 + debuffs[i] / 100));
    }
    // Gobal Aura
    base_damage = Math.trunc(base_damage * global_aura)
    // Wards
    for(let i = 0; i < shields.length; i++) {
        // Remove shield percentage from total pierce
        if(pierce > 0) {
            var val = parseInt(shields[i]) + pierce;
            pierce = Math.max(0, pierce + parseInt(shields[i]));
            // If any shield remains
            if(val < 0) {
                base_damage = Math.trunc(base_damage * (1 + val / 100));
            }
        // If there is no pierce
        }else {
            base_damage = Math.trunc(base_damage * (1 + shields[i] / 100));
        }
    }
    for(let i = 0; i < traps.length; i++) {
        base_damage = Math.trunc(base_damage * (1 + traps[i] / 100));
    }
    // Enemy Aura
    if(enemy_aura < 0 && pierce > 0) {
        var val = enemy_aura + pierce;
        pierce = Math.max(0, pierce + enemy_aura);
        if(val < 0) {
            base_damage = Math.trunc(base_damage * (1 + val / 100));
        }
    }else {
        base_damage = Math.trunc(base_damage * (1 + enemy_aura / 100));
    }
    
    // Remove any enemy resistance with left-over pierce (e.g., 10 Res & 20 pierce -> 1x damage)
    // or boost damage with negative resistance
    if(enemy_res > 0) {
        enemy_res = Math.max(0, enemy_res - pierce);
        base_damage = Math.trunc(base_damage * (1 - enemy_res / 100));
    }else if(enemy_res < 0) {
        base_damage = Math.trunc(base_damage * (1 - enemy_res / 100));
    }
    

    // Display non-crit and crit damage
    document.getElementById("base_damage").value = base_damage;
    document.getElementById("crit_damage").value = Math.trunc(base_damage * crit_boost);
}

function add_buff(id) {
    if(id == "charm_add") {
        var val = document.getElementById("charm_input").value;
        if(val != 0) {
            var btn = document.createElement("button");
            btn.value = val;
            btn.addEventListener("click", del_buff);
            if(val > 0) {
                // If positive value, add value to blades and create button in blade list
                blades.push(val);
                btn.className = "blade";
                btn.innerText = "+" + val + "%";
                document.getElementById("blade_list").appendChild(btn);
                blade_btns.push(btn);
            }else {
                // If negative value, add value to debuffs and create button in debuff list
                debuffs.push(val);
                btn.className = "debuff";
                btn.innerText = val + "%";
                document.getElementById("debuff_list").appendChild(btn);
                debuff_btns.push(btn);
            }

            // Clear input
            document.getElementById("charm_input").value = "";
        }
    }else if(id == "ward_add") {
        var val = document.getElementById("ward_input").value;
        if(val != 0) {
            var btn = document.createElement("button");
            btn.value = val;
            btn.addEventListener("click", del_buff);
            if(val > 0) {
                // If postive value, add value to traps and create button in trap list
                traps.push(val);
                btn.className = "trap";
                btn.innerText = "+" + val + "%";
                document.getElementById("trap_list").appendChild(btn);
                trap_btns.push(btn);
            }else {
                // If negative value, add value to shields and create button in shield list
                shields.push(val);
                btn.className = "shield";
                btn.innerText = val + "%";
                document.getElementById("shield_list").appendChild(btn);
                shield_btns.push(btn);
            }
            
            // Clear input
            document.getElementById("ward_input").value = "";
        }
    }else if(id == "pierce_add") {
        var val = document.getElementById("pierce_mod_input").value;
        if(val != 0) {
            // Add pierce to pierces
            pierces.push(val);

            // Crate button in pierce list
            var btn = document.createElement("button");
            btn.className = "pierce";
            btn.value = val;
            btn.addEventListener("click", del_buff);
            if(val > 0) {
                btn.innerText = "+" + val + "%";
            }else {
                btn.innerText = val + "%";
            }
            document.getElementById("pierce_list").appendChild(btn);
            pierce_btns.push(btn);
            document.getElementById("pierce_mod_input").value = "";
        }
    }

    // Re-calculate damage after new input
    calc_damage();
}

function del_buff() {
    if(this.className == "blade") {
        // Remove value from blades and remove button
        var idx = blades.indexOf(this.value);
        blades.splice(idx, 1);
        document.getElementById("blade_list").removeChild(this);
        blade_btns.splice(idx, 1);
    }else if(this.className == "debuff") {
        var idx = debuffs.indexOf(this.value);
        debuffs.splice(idx, 1);
        document.getElementById("debuff_list").removeChild(this);
        debuff_btns.splice(idx, 1);
    }else if(this.className == "trap") {
        var idx = traps.indexOf(this.value);
        traps.splice(idx, 1);
        document.getElementById("trap_list").removeChild(this);
        trap_btns.splice(idx, 1);
    }else if(this.className == "shield") {
        var idx = shields.indexOf(this.value);
        shields.splice(idx, 1);
        document.getElementById("shield_list").removeChild(this);
        shield_btns.splice(idx, 1);
    }else if(this.className == "pierce") {
        var idx = pierces.indexOf(this.value);
        pierces.splice(idx, 1);
        document.getElementById("pierce_list").removeChild(this);
        pierce_btns.splice(idx, 1);
    }

    // Re-calculate damage after removal
    calc_damage();
}

function rem_all(id) {
    // Remove all from respective arrays and button lists
    if(id == "blade_remove_all") {
        blades = [];
        blades_btns = [];
        document.getElementById("blade_list").replaceChildren();
    }else if(id == "debuff_remove_all") {
        debuffs = [];
        debuff_btns = [];
        document.getElementById("debuff_list").replaceChildren();
    }else if(id == "trap_remove_all") {
        traps = [];
        traps_btns = [];
        document.getElementById("trap_list").replaceChildren();
    }else if(id == "shield_remove_all") {
        shields = [];
        shield_btns = [];
        document.getElementById("shield_list").replaceChildren();
    }else if(id == "pierce_remove_all") {
        pierces = [];
        pierce_btns = [];
        document.getElementById("pierce_list").replaceChildren();
    }

    // Re-calculate damage after removal
    calc_damage();
}

function reset() {
    // Remove button lists
    var ids = ["blade_remove_all", "debuff_remove_all", "trap_remove_all", "shield_remove_all", "pierce_remove_all"];
    for (var id of ids) {
        rem_all(id);
    }
    
    // Clear Enemy Stats
    document.getElementById("crit_boost").value = '';
    document.getElementById("enemy_res_input").value = '';

    // Clear Auras
    document.getElementById("global_aura").value = '';
    document.getElementById("personal_aura").value = '';
    document.getElementById("enemy_aura").value = '';
}

function updateDamageModeView() {
    document.querySelectorAll('.regular').forEach(el => {
        el.style.display = reg ? '' : 'none';
    });
    document.querySelectorAll('.pip').forEach(el => {
        el.style.display = reg ? 'none' : '';
    });
}

function update_reg(id) {
    if(id == "reg_btn") {
        reg = true;
    }else if(id == "pip_btn") {
        reg = false;
    }
    updateDamageModeView();
    calc_damage();
}

// Add key listeners to non-static input fields
document.getElementById("charm_input").addEventListener("keypress", function(event) {
    if(event.key === "Enter") {
        add_buff("charm_add");
    }
});

document.getElementById("ward_input").addEventListener("keypress", function(event) {
    if(event.key === "Enter") {
        add_buff("ward_add");
    }
});

document.getElementById("pierce_mod_input").addEventListener("keypress", function(event) {
    if(event.key === "Enter") {
        add_buff("pierce_add");
    }
});

// Calculate damage upon input field change, excluding action inputs
const inputs = document.querySelectorAll("input");
const excludedInputs = ["ward_input", "charm_input", "pierce_mod_input"];
inputs.forEach(input => {
    if(!excludedInputs.includes(input.id)) {
        input.addEventListener('input', () => {
            calc_damage();
        });
    }
});

// Global key listener to recalculate damage
document.addEventListener("keydown", function(event) {
    if(event.key === "Enter") {
        calc_damage();
    }
});

// Initialize visible damage mode on load
updateDamageModeView();