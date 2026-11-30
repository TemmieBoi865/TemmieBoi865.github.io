function drawUI(){
    if(gameOn == true){
        Canvas.ctx.font = '25px Georgia';
        Canvas.ctx.fillStyle = 'rgb(200,200,200)';
        Canvas.ctx.fillRect(0,0,200,75);
        Canvas.ctx.stroke = 'black';
        Canvas.ctx.lineWidth = 3;
        Canvas.ctx.strokeRect(0,0,200,75);
        Canvas.ctx.fillStyle = 'black';
        Canvas.ctx.fillText("Health: " + player.health, 25,37.5);
        Canvas.ctx.fillText("Cash: " + player.money, 25,62.5);
        // Canvas.ctx.fillText(waveTracker.waves, 200,200);
    }else{
        
    }
    

    if(isBrowserFullscreen() == false){
        Canvas.ctx.font = '100px Georgia';
        Canvas.ctx.fillStyle = 'black';
        Canvas.ctx.fillText("Click To Go Fullscreen To Continue", 0,425);
    }

    if(player.menu == true && gameOn){
        Canvas.fillRect(800,450,1400,700,'rgb(100,100,100)');
        Canvas.fillText('Game',750,150,100,'#000000');
        Canvas.fillText('Player Stats',150,200,500,'#000000');
        Canvas.fillText('Speed: '+player.speed,150,250,500,'#000000');
        Canvas.fillText('Damage: '+player.damage,150,275,500,'#000000');
        Canvas.fillText('Shot CD: '+player.shotCD,150,300,500,'#000000');
        Canvas.fillText('Bullet Spread: '+player.spread,150,325,500,'#000000');
    }
}

function onClick(){
    if(rogueLikeManager.shop == true){
        rogueLikeManager.checkClick();
    }
    if(isBrowserFullscreen() == false){
        console.log('fullscreen');
        fullScreen();
    }
}

function getDistance(target1,target2){
    return Math.sqrt(Math.pow(target2.position.x-target1.position.x,2)+Math.pow(target2.position.y-target1.position.y,2));
}

function playerMovement(player){
    if(keysDown.has('f')){
        player.doAbility();
    }
    if(keysDown.has('w')){
        player.velocity.y = -player.speed;
        if(keysDown.has('d')){
            player.velocity.normalize(player.speed,-45);
            return;
        }
        if(keysDown.has('a')){
            player.velocity.normalize(player.speed,-135);
            return;
        }
    }
    else if(keysDown.has('s')){
        player.velocity.y = player.speed;
        if(keysDown.has('d')){
            player.velocity.normalize(player.speed,45);
            return;
        }
        if(keysDown.has('a')){
            player.velocity.normalize(player.speed,135);
            return;
        }
    }
    else{
        player.velocity.y = 0;
    }

    if(keysDown.has('d')){
        player.velocity.x = player.speed;
    }
    else if(keysDown.has('a')){
        player.velocity.x = -player.speed;
    }
    else{
        player.velocity.x = 0;
    }
}

function getAngle(target1,target2){
    if(target2.position.x-target1.position.x >= 0){
        return toDeg(Math.atan((target2.position.y-target1.position.y)/(target2.position.x-target1.position.x)));
    }
    if(target2.position.x-target1.position.x < 0){
        return 180+toDeg(Math.atan((target2.position.y-target1.position.y)/(target2.position.x-target1.position.x)));
    }
}

async function drawExplosion(position,radius){
    let id = setInterval(() => {
        Canvas.fillCircle(position.x,position.y,radius,'red');
    },5);
    await wait(20);
    clearInterval(id);
}

class Position{
    constructor(x,y){
        this.x = x;
        this.y = y;
    }
}

class Size{
    constructor(w,h){
        this.w = w;
        this.h = h;
    }
}

class Vector{
    constructor(x=0,y=0){
        this.x = x;
        this.y = y;
    }
    normalize(velocity,angle){
        this.x = velocity*Math.cos(toRad(angle));
        this.y = velocity*Math.sin(toRad(angle));
    }
}

class EnemyTracker{
    constructor(){
        this.enemiesList = [];
        this.enemiesAlive = 0;
        this.ids = 0;
    }
    getById(id){
        for(let i = 0; i < this.enemiesList.length; i++){
            if(this.enemiesList[i].id == id){
                return this.enemiesList[i];
            }
        }
        return null;
    }
    drawAll(){
        let enemies = this.enemiesList;
        for(let i = 0; i < enemies.length; i++){
            try{
                enemies[i].draw();
            }
            catch{
                continue;
            }
        }
    }
    simulateAll(){
        let enemies = this.enemiesList;
        this.enemiesAlive = 0;
        for(let i = 0; i < enemies.length; i++){
            try{
                enemies[i].checkHit();
                enemies[i].move();
                if(enemies[i].alive && enemies[i].counts){
                    this.enemiesAlive++;
                }
            }
            catch{
                continue;
            }
        }
    }
}

class Enemy{
    constructor(position,size,speed,img,health,cash,startBehavior,behavior,counts){
        this.id = enemyTracker.ids;
        enemyTracker.ids++;
        this.position = position;
        this.index = enemyTracker.enemiesList.length;
        this.size = size;
        this.speed = speed;
        this.velocity = new Vector();
        this.img = img;
        this.health = Math.round(health * (waveTracker.wave/10 + 1));
        this.cash = Math.round(cash * (waveTracker.wave/20 + 1));
        this.startBehavior = startBehavior;
        this.time = 0;
        this.alive = true;
        this.behavior = behavior;
        this.counts = counts;
        enemyTracker.enemiesList.push(this);
    }
    checkHit(){
        if(this.alive)
        {
            for(let i = 0; i < bulletTracker.bullets.length; i++){
                try{
                    let bullet = bulletTracker.bullets[i];
                    if(bullet.delay <= 0){
                        if((bullet.position.x + bullet.size.w/2) >= (this.position.x-this.size.w/2) && (bullet.position.x-bullet.size.w/2) <= (this.position.x+this.size.w/2) && (bullet.position.y + bullet.size.h/2) >= (this.position.y - this.size.h/2) && (bullet.position.y-bullet.size.h/2) <= (this.position.y+this.size.h/2) && bullet.exists && bullet.tags == 'player'){
                            bullet.pierce--;
                            bullet.delay = 5;
                            if(bullet.pierce <= 0){
                                bullet.delete();
                            }
                            if(player.upgrades.has('Mines')){
                                drawExplosion(bullet.position,player.explosionRadius);
                                for(let i = 0; i < enemyTracker.enemiesList.length; i++){
                                    if(getDistance(bullet,enemyTracker.enemiesList[i]) <= player.explosionRadius + 100){
                                        enemyTracker.enemiesList[i].health -= player.damage*player.damageMult;
                                    }
                                }
                            }
                            this.health -= player.damage*player.damageMult;
                            if(this.health <= 0){
                                player.money+=this.cash;
                            }
                        }
                    }
                }
                catch{
                    continue;
                }
            }
            let bullet = player;
            if((bullet.position.x + bullet.size.w/4) >= (this.position.x-this.size.w/2) && (bullet.position.x-bullet.size.w/4) <= (this.position.x+this.size.w/2) && (bullet.position.y + bullet.size.h/4) >= (this.position.y - this.size.h/2) && (bullet.position.y-bullet.size.h/4) <= (this.position.y+this.size.h/2) && bullet.iFrame <= 0){
                player.health--;
                player.iFrame = 50;
            }
            if(this.health <= 0){
                this.alive = false;
                this.delete();
            }
        }
    }
    draw(){
        if(this.alive){
            if(this.img != null){
                Canvas.drawImage(this.img,this.position.x,this.position.y,this.size.w,this.size.h);
            } else {
                Canvas.fillRect(this.position.x,this.position.y,this.size.w,this.size.h,'#000000',0);
            }
        }
    }
    move(){
        if(this.alive){
            if(this.time == 0){
                this.startBehavior();
            }
            this.time++;
            
            this.behavior();

            this.position.x += this.velocity.x;
            this.position.y += this.velocity.y;

            if(this.position.x - this.size.w/2 < -100 || this.position.x + this.size.w/2 > 1700 || this.position.y - this.size.h/2 < -100 || this.position.y + this.size.h/2 > 1000){
                this.delete();
            }
        }
    }
    delete(){
        for(let i = 0; i < enemyTracker.enemiesList.length; i++){
            if(this.id == enemyTracker.enemiesList[i].id){
                try{
                    // player.money++;
                    enemyTracker.enemiesList.splice(i,1);
                }
                catch{
                    return;
                }
            }
        }
    }
}

class WaveEnemy{
    constructor(position,size,speed,img,health,cash,startBehavior,behavior,counts=true){
        this.position = position;
        this.size = size;
        this.speed = speed;
        this.img = img;
        this.health = health;
        this.cash = cash;
        this.startBehavior = startBehavior;
        this.behavior = behavior;
        this.counts = counts;
        this.alive = true;
    }
    async spawn(){
        new Warning(new Position(this.position.x,this.position.y),new Size(100,100)).spawn();
        await wait(500);
        new Enemy(new Position(this.position.x,this.position.y),new Size(this.size.w,this.size.h),this.speed,this.img,this.health,this.cash,this.startBehavior,this.behavior,this.counts);
    }
}

class Player{
    constructor(position,size,speed){
        this.position = position;
        this.size = size;
        this.velocity = new Vector(0,0);
        this.speed = speed;
        this.rotation = 0;

        this.upgrades = new Set();

        this.shotCD = 200;
        this.spread = 0;
        this.canShoot = true;
        this.damage = 1;
        this.damageMult = 1;
        this.bulletSize = new Size(50,5);
        this.bulletDecay = -1;
        this.bulletPierce = 1;
        this.bulletSpeed = 20;

        this.explosionRadius = 50;

        this.menu = false;

        this.ability = function(){
            player.position.x = mouse.position.x;
            player.position.y = mouse.position.y;
        };
        this.abilityCD = 1000;
        this.canAbility = true;
        this.bulletCount = 0;
        this.health = 10;
        this.iFrame = 0;

        this.money = 0;
    }
    async fireShot(){
        if(player.health <= 0){
            return;
        }
        if(this.canShoot){
            new Bullet(new Position(this.position.x,this.position.y),25,this.bulletSize,this.rotation + (Math.random()-0.5)*this.spread,'player');
            this.canShoot = false;
            await wait(this.shotCD);
            this.canShoot = true;
        }
    }
    async doAbility(){
        if(player.health <= 0){
            return;
        }
        if(this.canAbility){
            this.canAbility = false;
            this.ability();
            await wait(this.abilityCD)
            this.canAbility = true;
        }
    }
    draw(){
        if(player.health > 0){
            Canvas.drawImage(elm('player.png'),this.position.x,this.position.y,this.size.w,this.size.h,this.rotation+90);
        }
    }
    move(){
        if(player.health <= 0){
            return;
        }
        this.iFrame--;
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        if(this.position.x - this.size.w/2 < 0){
            this.position.x = this.size.w/2;
        }
        if(this.position.x + this.size.w/2 > 1600){
            this.position.x = 1600 - this.size.w/2;
        }
        if(this.position.y - this.size.h/2 < 0){
            this.position.y = this.size.h/2;
        }
        if(this.position.y + this.size.h/2 > 900){
            this.position.y = 900 - this.size.h/2;
        }

    }
}

class Bullet{
    constructor(position,speed,size,direction,tag){
        this.position = position;
        this.id = bulletTracker.count;
        this.velocity = new Vector();
        this.velocity.normalize(speed,direction);
        this.size = size;
        this.direction = direction;
        this.properties = new Set();
        this.tags = tag;
        this.exists = true;
        this.decay = player.bulletDecay;
        this.pierce = player.bulletPierce;
        this.delay = 0;
        this.time = 0;
        if(this.tags == 'enemy'){
            this.decay = -1;
            this.pierce = 1;
        }
        if(this.tags == 'player'){
            this.velocity.normalize(player.bulletSpeed,direction);
        }
        bulletTracker.bullets.push(this);
        bulletTracker.count++;
    }
    addProperties(...property){
        for(let i = 0; i < property.length; i++){
            this.properties.add(property);
        }
    }
    removeProperties(...property){
        for(let i = 0; i < property.length; i++){
            this.properties.remove(property);
        }
    }
    move(){
        this.time++;
        this.delay--;
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;
        if(this.position.x < -50 || this.position.x > 1650 || this.position.y < -50 || this.position.y > 950){
            this.delete();
        }
        if(player.upgrades.has('Tracking Bullets') && this.tags == 'player'){
            if(enemyTracker.enemiesList.length <= 0){
                return;
            }
            let enemy = enemyTracker.enemiesList[0];
            let temp = 99999;
            for(let i = 0; i < enemyTracker.enemiesList.length; i++){
                if(getDistance(this,enemyTracker.enemiesList[i]) < temp){
                    temp = getDistance(this,enemyTracker.enemiesList[i]);
                    enemy = enemyTracker.enemiesList[i];
                }
            }
            this.direction = getAngle(this,enemy);
            this.velocity.normalize(20,this.direction);
        }
        if(player.upgrades.has('Spinning Bullets') && this.tags == 'player'){
            this.direction += 5;
            this.velocity.normalize(player.bulletSpeed,this.direction);
        }
        if(player.upgrades.has('Mines') && this.tags == 'player'){
            this.direction += 1;
        }
        this.decay --;
        if(this.decay == 0){
            this.delete();
        }
    }
    draw(){
        let color = 'black';
        if(this.tags == 'player'){
            color = 'green';
        }
        if(this.tags == 'enemy'){
            color = 'red';
            if(this.position.x > player.position.x - player.size.w/2 && this.position.x < player.position.x + player.size.w/2 && this.position.y < player.position.y + player.size.h/2 && this.position.y > player.position.y - player.size.h/2){
                if(player.iFrame <= 0){
                    player.health--;
                    player.iFrame = 50;
                }
                this.delete();
            }
        }
        Canvas.fillRect(this.position.x,this.position.y,this.size.w,this.size.h,color,this.direction);
    }
    delete(){
        for(let i = 0; i < bulletTracker.bullets.length; i++){
            if(bulletTracker.bullets[i].id == this.id){
                bulletTracker.bullets.splice(i,1);
            }
        }
    }
}

class BulletTracker{
    constructor(){
        this.bullets = [];
        this.count = 0;
    }
    simulateAll(){
        for(let i = 0; i < this.bullets.length; i++){
            this.bullets[i].move();
        }
    }
    drawAll(){
        for(let i = 0; i < this.bullets.length; i++){
            this.bullets[i].draw();
        }
    }
}

class Mouse{
    constructor(){
        this.position = new Position(0,0)
        this.down = false;
    }
}

class Wave{
    constructor(...miniWave){
        this.miniWaves = miniWave;
        this.miniWaves.push(['conditional',function(){return enemyTracker.enemiesAlive == 0}])
        this.stage = 0;
        this.spawning = false;
        this.repeat = 0;
        waveTracker.waves.push(this);
    }
    async spawn(){
        if(this.stage >= this.miniWaves.length-1 || this.spawning || rogueLikeManager.shot == true){
            return;
        }
        let wave = this.miniWaves[this.stage];
        if(wave[0] == 'conditional'){
            if(wave[1]()){
                this.stage++;
                for(let i1 = 2; i1 < wave.length; i1++){
                    if(typeof(wave[i1]) == 'number'){
                        await wait(wave[i1]);
                        continue;
                    }
                    wave[i1].spawn();
                }
            }
        }

        if(wave[0] == 'delay'){
            this.spawning = true;
            await wait(wave[1])
            for(let i1 = 2; i1 < wave.length; i1++){
                if(typeof(wave[i1]) == 'number'){
                    await wait(wave[i1]);
                    continue;
                }
                wave[i1].spawn();
            }
            await wait(1000);
            this.spawning = false;
            this.stage++;
        }

        if(wave[0] == 'repeatDelay'){
            this.spawning = true;
            for(let i2 = 0; i2 < wave[2]; i2++){
                await wait(wave[1])
                for(let i1 = 3; i1 < wave.length; i1++){
                    if(gameOn == false || player.menu == true){
                        await wait(100);
                        i1--;
                        continue;
                    }
                    if(typeof(wave[i1]) == 'number'){
                        await wait(wave[i1]);
                        continue;
                    }
                    if(rogueLikeManager.shop == true){
                        return;
                    }
                    wave[i1].spawn();
                }
            }
            await wait(1000);
            this.spawning = false;
            this.stage++;
        }

        if(wave[0] == 'repeatDelayContinue'){
            // this.spawning = true;
            this.stage++;
            for(let i2 = 0; i2 < wave[2]; i2++){
                await wait(wave[1])
                for(let i1 = 3; i1 < wave.length; i1++){
                    if(gameOn == false || player.menu == true){
                        await wait(100);
                        i1--;
                        continue;
                    }
                    if(typeof(wave[i1]) == 'number'){
                        await wait(wave[i1]);
                        continue;
                    }
                    if(rogueLikeManager.shop == true){
                        return;
                    }
                    wave[i1].spawn();
                }
            }
            // this.spawning = false;
        }

        if(wave[0] == 'conditionalContinue'){
            this.stage++;
            
        }
    }
    waveOver(){
        if(this.stage >= this.miniWaves.length - 1 && enemyTracker.enemiesAlive == 0){
            this.stage = 0;
            return true;
        }
        return false;
    }
}

class BossWave{
    constructor(...miniWave){
        this.miniWaves = miniWave;
        this.miniWaves.push(['conditional',function(){return enemyTracker.enemiesAlive == 0}])
        this.stage = 0;
        this.spawning = false;
        this.repeat = 0;
        waveTracker.bossWaves.push(this);
    }
    async spawn(){
        if(this.stage >= this.miniWaves.length-1 || this.spawning || rogueLikeManager.shot == true){
            return;
        }
        let wave = this.miniWaves[this.stage];
        if(wave[0] == 'conditional'){
            if(wave[1]()){
                this.stage++;
                for(let i1 = 2; i1 < wave.length; i1++){
                    if(typeof(wave[i1]) == 'number'){
                        await wait(wave[i1]);
                        continue;
                    }
                    wave[i1].spawn();
                }
            }
        }

        if(wave[0] == 'delay'){
            this.spawning = true;
            await wait(wave[1])
            for(let i1 = 2; i1 < wave.length; i1++){
                if(typeof(wave[i1]) == 'number'){
                    await wait(wave[i1]);
                    continue;
                }
                wave[i1].spawn();
            }
            await wait(1000);
            this.spawning = false;
            this.stage++;
        }

        if(wave[0] == 'repeatDelay'){
            this.spawning = true;
            for(let i2 = 0; i2 < wave[2]; i2++){
                await wait(wave[1])
                for(let i1 = 3; i1 < wave.length; i1++){
                    if(typeof(wave[i1]) == 'number'){
                        await wait(wave[i1]);
                        continue;
                    }
                    if(rogueLikeManager.shop == true){
                        return;
                    }
                    wave[i1].spawn();
                }
            }
            await wait(1000);
            this.spawning = false;
            this.stage++;
        }

        if(wave[0] == 'repeatDelayContinue'){
            // this.spawning = true;
            this.stage++;
            for(let i2 = 0; i2 < wave[2]; i2++){
                await wait(wave[1])
                for(let i1 = 3; i1 < wave.length; i1++){
                    if(typeof(wave[i1]) == 'number'){
                        await wait(wave[i1]);
                        continue;
                    }
                    if(player.menu == true){
                        i1++;
                    }
                    if(rogueLikeManager.shop == true){
                        return;
                    }
                    if(player.menu == false){
                        wave[i1].spawn();
                    }
                }
            }
            // this.spawning = false;
        }

        if(wave[0] == 'conditionalContinue'){
            this.stage++;
            
        }
    }
    waveOver(){
        if(this.stage >= this.miniWaves.length - 1 && enemyTracker.enemiesAlive == 0){
            this.stage = 0;
            return true;
        }
        return false;
    }
}

class WaveTracker{
    constructor(){
        this.wave = 0;
        this.bossWaves = [];
        this.waves = [];
        this.currentWave
        this.waveRunning = false;
        this.waveIndex = null;
        this.loop = null;
    }
    spawnWave(){
        if(this.waveRunning == false){
            this.wave++;
            if(this.wave%10 != 0){
                this.waveIndex = Math.floor(Math.random()*this.waves.length-0.001);
                // this.waveIndex = 1;
                this.currentWave = this.waves[this.waveIndex];
                this.waveRunning = true;
            }else{
                this.currentWave = this.bossWaves[Math.floor(Math.random()*this.bossWaves.length-0.0001)];
                this.waveRunning = true;
            }
        }
        if(this.waveRunning == true && rogueLikeManager.shop == false){
            this.currentWave.spawn();
        }
        if(this.currentWave.waveOver() && rogueLikeManager.shop == false){
            this.waveRunning = false;
            rogueLikeManager.shop = true;
            rogueLikeManager.spawnUpgrades();
        }
    }
}

class Upgrade{
    constructor(name,cost,func = function(){},conditional = function(){return true},...description){
        this.name = name;
        this.cost = cost;
        this.func = func;
        this.conditional = conditional;
        this.description = description;
    }
    buy(){
    }
}

class RogueLikeManager{
    constructor(){
        this.upgrades = [


            new Upgrade('Speed', 10, function(){
                player.speed += 1
            },function(){
                return true
            },'Gradually gets the zoomies*','+1 Speed'),


            new Upgrade('Spray Gun',20,function(){
                player.shotCD -= 20;
                player.spread += 5
            },function(){
                return !player.upgrades.has('Mines')
            },'Pew Pew','-10 shot CD','+5 bullet spread'),


            new Upgrade('Health',5,function(){
                player.health += 2
            },function(){
                return true
            },'PLEASE I NEED','HEALTH T-T','+2 Health'),


            new Upgrade('Damage',20,function(){
                player.damage += 1
            },function(){
                return true
            },'More damage','+1 Damage'),


            new Upgrade('Focus Shot',25,function(){
                player.damage += 1; 
                player.spread -= 10; 
                if(player.spread < 0){
                    player.spread = 0
                }
                player.shotCD += 5;
                },function(){
                    return !player.upgrades.has('Mines')
                },'Your bullets need to','Lock in','+5 shot CD','+1 Damage','-5 bullet spread'),


            new Upgrade('Spinning Bullets',20,function(){
                player.bulletDecay = 400
            },function(){return !player.upgrades.has('Spinning Bullets') && !player.upgrades.has('Mines') && !player.upgrades.has('Tracking Bullets')},'Makes bullets dumb','Makes bullets spin','in circles'),


            new Upgrade('Spin Longer',25,function(){
                player.bulletDecay += 50
            },function(){return player.upgrades.has('Spinning Bullets') && !player.upgrades.has('Tracking Bullets')},'Bullets Spin Longer'),


            new Upgrade('Tracking Bullets',200,function(){
                player.upgrades.delete('Spinning Bullets'); 
                player.bulletDecay += 1000;
            },() => player.upgrades.has('Spinning Bullets') && !player.upgrades.has('Tracking Bullets'),'They track enemies'),


            new Upgrade('Fly Longer',25,function(){
                player.bulletDecay += 50
            },function(){return player.upgrades.has('Tracking Bullets')},'Bullets Fly Longer'),


            new Upgrade('Piercing Bullet',50,function(){
                player.bulletPierce += 1
            },function(){return true},'Bullet phasing','+1 Bullet Pierce'),


            new Upgrade('Mines',25,function(){
                player.bulletSpeed = 0; 
                player.damage += 25; 
                player.bulletSize = new Size(25,25); 
                player.shotCD += 1500; 
                player.damageMult += 1;
            },function(){
                return (!player.upgrades.has('Spinning Bullets') && !player.upgrades.has('Mines') && !player.upgrades.has('Tracking Bullets'))
            },'Lays mines instead','of shooting bullets','Lots more dmg'),


            new Upgrade('Bigger Mines',30,function(){
                player.bulletSize.w += 5; 
                player.bulletSize.h += 5;
            },function(){
                return player.upgrades.has('Mines')
            },'Larger Mines'),


            new Upgrade('Faster Placement',50,function(){
                player.shotCD -= 50;
            },function(){
                return player.upgrades.has('Mines')
            },'Faster placment of mines','-100 shot CD'),

            
            new Upgrade('Larger Explosion',50,function(){
                player.explosionRadius += 15;
            },function(){
                return player.upgrades.has('Mines')
            },'+10 Explosion Radius'),

        ];
        this.upgradeList = [];
        this.presentedUpgrades = [];
        this.shop = false;
        this.priceMult = 1;
    }
    buy(i){
        if(player.money >= Math.round(this.presentedUpgrades[i].cost*this.priceMult)){
            player.money -= Math.round(this.presentedUpgrades[i].cost*this.priceMult);
            this.presentedUpgrades[i].func();
            player.upgrades.add(this.presentedUpgrades[i].name);
            this.upgradeList.push(this.presentedUpgrades[i]);
            this.presentedUpgrades[i] = new Upgrade('Bought!',0,function(){rogueLikeManager.priceMult-=0.2},false,'Item Bought!');
            this.priceMult += 0.2;
        }
    }
    leaveShop(){
        this.shop = false;
    }
    checkClick(){
        for(let i = 0; i < 3; i++){
            if(mouse.position.x >= 250+400*i && mouse.position.x <= 550+400*i && mouse.position.y >= 100 && mouse.position.y <= 400){
                this.buy(i);
            }
        }
        if(mouse.position.x >= 1425 && mouse.position.x <= 1575 && mouse.position.y >= 825 && mouse.position.y <= 875){
            this.leaveShop();
        }
        if(mouse.position.x >= 25 && mouse.position.x <= 175 && mouse.position.y >= 825 && mouse.position.y <= 875){
            if(player.money >= 2){
                this.spawnUpgrades();
                player.money -= 2;
            }
        }
    }
    draw(){
        Canvas.fillRect(400,250,300,400,'rgb(175,175,175)',0);
        Canvas.strokeRect(400,250,300,400,'#000000',0);
        Canvas.fillText(this.presentedUpgrades[0].name,275,75,200,'#000000');
        Canvas.fillText(Math.round(this.presentedUpgrades[0].cost*this.priceMult) + '$',275,100,200,'#000000');
        for(let i = 0; i < this.presentedUpgrades[0].description.length; i++){
            Canvas.fillText(this.presentedUpgrades[0].description[i],275,150+30*i,200,'#000000');
        }

        Canvas.fillRect(800,250,300,400,'rgb(175,175,175)',0);
        Canvas.strokeRect(800,250,300,400,'#000000',0);
        Canvas.fillText(this.presentedUpgrades[1].name,675,75,200,'#000000');
        Canvas.fillText(Math.round(this.presentedUpgrades[1].cost*this.priceMult) + '$',675,100,200,'#000000');
        for(let i = 0; i < this.presentedUpgrades[1].description.length; i++){
            Canvas.fillText(this.presentedUpgrades[1].description[i],675,150+30*i,200,'#000000');
        }

        Canvas.fillRect(1200,250,300,400,'rgb(175,175,175)',0);
        Canvas.strokeRect(1200,250,300,400,'#000000',0);
        Canvas.fillText(this.presentedUpgrades[2].name,1075,75,200,'#000000');
        Canvas.fillText(Math.round(this.presentedUpgrades[2].cost*this.priceMult) + '$',1075,100,200,'#000000');
        for(let i = 0; i < this.presentedUpgrades[2].description.length; i++){
            Canvas.fillText(this.presentedUpgrades[2].description[i],1075,150+30*i,200,'#000000');
        }

        Canvas.fillRect(1500,850,150,50,'rgb(175,0,0)',0);
        Canvas.strokeRect(1500,850,150,50,'#000000',0);
        Canvas.fillText('Exit', 1475, 855, 350, '#000000');

        Canvas.fillRect(100,850,150,50,'rgb(0,175,0)',0);
        Canvas.strokeRect(100,850,150,50,'#000000',0);
        Canvas.fillText('Reroll -2$', 60, 855, 350, '#000000');
    }
    spawnUpgrades(){
        this.presentedUpgrades = [];
        this.upgradeList = [];
        for(let i = 0; i < this.upgrades.length; i++){
            this.upgradeList.push(this.upgrades[i]);
        }
        let e = 3;
        for(let i = 0; i < e; i++){
            let f = Math.floor(Math.random()*this.upgradeList.length-0.001);
            // f = 0;
            if(this.upgradeList[f].conditional()){
                this.presentedUpgrades.push(this.upgradeList[f])
                this.upgradeList.splice(f,1);
            }else{
                e++;
            }
        }
    }
}

class Warning{
    constructor(position,size=new Size(50,50)){
        this.position = position;
        this.size = size;
        this.count = 0;
    }
    spawn(){
        warningTracker.warnings.push(this);
    }
    draw(){
        Canvas.fillRect(this.position.x,this.position.y,this.size.w,this.size.h,'red');
    }
}

class WarningTracker{
    constructor(){
        this.warnings = [];
    }
    drawAll(){
        for(let i = 0; i < this.warnings.length; i++){
            this.warnings[i].count++;
            if(this.warnings[i].count%4 <= 1){
                this.warnings[i].draw();
            }
            if(this.warnings[i].count >= 25){
                this.warnings.splice(i,1);
            }
        }
    }
}

const warningTracker = new WarningTracker();
const keysDown = new Set();
const mouse = new Mouse();
const bulletTracker = new BulletTracker();
const enemyTracker = new EnemyTracker();
const player = new Player(new Position(800,450),new Size(50,50),10);
const waveTracker = new WaveTracker();
const rogueLikeManager = new RogueLikeManager();
var gameOn = false;

document.addEventListener('keydown',(event)=>{
    keysDown.add(event.key);
    if(event.key == '0'){
        start();
    }
    if(event.key == 'p' && gameOn){
        player.menu = !player.menu;
    }
	if(event.key == 'e' && gameOn){
        if(rogueLikeManager.shop == true){
            rogueLikeManager.leaveShop();
        }
	}
    if(event.key == 'r' && gameOn){
        if(rogueLikeManager.shop == true && player.money >= 2){
            rogueLikeManager.spawnUpgrades();
            player.money -= 2;
        }
	}
    if(rogueLikeManager.shop == true && gameOn){
        if(event.key == '1'){
            rogueLikeManager.buy(0);
        }
        if(event.key == '2'){
            rogueLikeManager.buy(1);
        }
        if(event.key == '3'){
            rogueLikeManager.buy(2);
        }
    }
    if(event.key == 'm' && gameOn){
        player.money += 10000;
    }
    if(event.key == 'g' && gameOn){
        let e = enemyTracker.enemiesList.length
        for(let i = 0; i < e; i++){
            enemyTracker.enemiesList[0].delete();
        }
    }
});

document.addEventListener('keyup',(event)=>{
    keysDown.delete(event.key);
});

document.addEventListener('mousemove',(event)=>{
    mouse.position.x = event.offsetX/window.innerWidth*1600;
    mouse.position.y = event.offsetY/window.innerHeight*900;
});

document.addEventListener('mousedown',(event)=>{
    mouse.down = true;
    mouse.position.x = event.offsetX/window.innerWidth*1600;
    mouse.position.y = event.offsetY/window.innerHeight*900;
    onClick();
});

document.addEventListener('mouseup',(event)=>{
    mouse.down = false;
});

const fullscreenQuery = window.matchMedia('(display-mode: fullscreen)');

const isBrowserFullscreen = () => fullscreenQuery.matches;

fullscreenQuery.addEventListener('change', (e) => {
  console.log(e.matches ? 'Browser fullscreen ON' : 'Browser fullscreen OFF');
});
