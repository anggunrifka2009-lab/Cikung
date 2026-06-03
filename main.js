const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const game = new Phaser.Game(config);

let player;
let cursors;
let foods;
let scoreText;
let healthText;
let score = 0;
let health = 3;
let isGameOver = false;
let gameStarted = false;
let eatSound;
let goSound;

function preload() {
    this.load.image('background', 'assets/background.png');
    
    this.load.image('telur', 'assets/telur.png');
    this.load.image('ayam', 'assets/ayam.png');
    this.load.image('keju', 'assets/keju.png');
    this.load.image('meat', 'assets/meat.png');

    this.load.image('apel', 'assets/apel.png');
    this.load.image('yemangka', 'assets/yemangka.png');
    this.load.image('brokoli', 'assets/brokoli.png');
    this.load.image('teyul yebus', 'assets/teyul yebus.png');
    this.load.image('udng', 'assets/udng.png');

    this.load.image('bsk', 'assets/bsk.png');
    this.load.image('glskc', 'assets/glskc.png');
    this.load.image('klng', 'assets/klng.png');
    this.load.image('psng', 'assets/psng.png');

    this.load.spritesheet('cikung', 'assets/cikung.png', {
        frameWidth: 300,
        frameHeight: 300
    });
    this.load.audio('eat', 'assets/eat.mp3');
    this.load.audio('go', 'assets/go.mp3');
}

function create() {
    const screenW = this.cameras.main.width;
    const screenH = this.cameras.main.height;

    const bg = this.add.image(screenW / 2, screenH / 2, 'background');
    bg.setDisplaySize(screenW, screenH);

    eatSound = this.sound.add('eat');
    goSound = this.sound.add('go');

    const startPanel = this.add.container(screenW / 2, screenH / 2);

    const panelBg = this.add.rectangle(0, 0, 520, 260, 0x000000, 0.35)
        .setStrokeStyle(3, 0xffffff, 0.4);

    const titleText = this.add.text(0, -55, '🐱 CIKUNG CATCH FOOD 🐱', {
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6
    }).setOrigin(0.5);

    const descText = this.add.text(0, 5, 'Bantu Cikung menangkap makanan\nhindari sampah yang jatuh!', {
        fontSize: '24px',
        align: 'center',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
    }).setOrigin(0.5);

    const startBtn = this.add.text(0, 90, 'MULAI', {
        fontSize: '30px',
        fontStyle: 'bold',
        backgroundColor: '#7ed957',
        color: '#ffffff',
        padding: { left: 30, right: 30, top: 12, bottom: 12 }
    })
    .setOrigin(0.5)
    .setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => {
        startBtn.setScale(1.05);
        startBtn.setStyle({ backgroundColor: '#95e06c' });
    });

    startBtn.on('pointerout', () => {
        startBtn.setScale(1);
        startBtn.setStyle({ backgroundColor: '#7ed957' });
    });

    startBtn.on('pointerdown', () => {
        startPanel.destroy();
        gameStarted = true;
        setupGame.call(this);
    });

    startPanel.add([panelBg, titleText, descText, startBtn]);
}

function setupGame() {
    const screenW = this.cameras.main.width;
    const screenH = this.cameras.main.height;

    player = this.physics.add.sprite(screenW / 2, screenH - 100, 'cikung', 0);
    player.setScale(0.5);
    player.setCollideWorldBounds(true);
    player.body.setSize(180, 240);
    player.body.setOffset(38, 16);

    foods = this.physics.add.group();

    scoreText = this.add.text(20, 20, 'Skor : 0', {
        fontSize: '32px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 5
    }).setDepth(10);

    healthText = this.add.text(screenW - 220, 20, 'Nyawa : 3', {
        fontSize: '32px',
        color: '#ff4d4d',
        stroke: '#000000',
        strokeThickness: 5
    }).setDepth(10);

    cursors = this.input.keyboard.createCursorKeys();

    this.time.addEvent({
        delay: 1500,
        callback: spawnFood,
        callbackScope: this,
        loop: true
    });

    this.physics.add.overlap(player, foods, handleOverlap, null, this);

    this.input.on('pointermove', function (pointer) {
        if (!gameStarted || isGameOver) return;
        player.x = pointer.x;
    }, this);
}

function update() {
    if (!gameStarted || isGameOver) return;

    const screenH = this.cameras.main.height;

    if (cursors.left.isDown) {
        player.setVelocityX(-600);
    } else if (cursors.right.isDown) {
        player.setVelocityX(600);
    } else {
        player.setVelocityX(0);
    }

    foods.children.iterate((item) => {
        if (item && item.y > screenH) {
            let isTrash = item.getData('isTrash');
            item.destroy();
            
            if (!isTrash) {
                handleMiss.call(this);
            }
        }
    });
}

function spawnFood() {
    if (isGameOver) return;

    const screenW = this.cameras.main.width;
    const x = Phaser.Math.Between(50, screenW - 50);

    const options = [
        'ayam', 'keju', 'meat', 'telur', 
        'apel', 'yemangka', 'brokoli', 'teyul yebus', 'udng',
        'bsk', 'glskc', 'klng', 'psng'
    ];
    const selected = Phaser.Math.RND.pick(options);

    let foodItem = foods.create(x, -50, selected);
    foodItem.setDisplaySize(55, 55);
    foodItem.setVelocityY(250 + (score * 1.5));

    const trashItems = ['bsk', 'glskc', 'klng', 'psng'];
    if (trashItems.includes(selected)) {
        foodItem.setData('isTrash', true);
    } else {
        foodItem.setData('isTrash', false);
    }
}

function handleOverlap(player, item) {
    let isTrash = item.getData('isTrash');
    item.destroy();

    player.setFrame(1);
    this.time.delayedCall(200, () => {
        if (!isGameOver) player.setFrame(0);
    });

    if (isTrash) {
        handleMiss.call(this);
        player.setTint(0xff3333);
        this.time.delayedCall(200, () => {
            if (!isGameOver) player.clearTint();
        });
    } else {
        score += 10;
        scoreText.setText('Skor : ' + score);
        eatSound.play();
    }
}

function handleMiss() {
    health -= 1;
    healthText.setText('Nyawa : ' + health);
    goSound.play();

    if (health <= 0) {
        isGameOver = true;
        this.physics.pause();
        player.setTint(0xff9999);

        const screenW = this.cameras.main.width;
        const screenH = this.cameras.main.height;

        let deviceKey = 'highScore_' + screenW + 'x' + screenH;
        let highScore = localStorage.getItem(deviceKey) || 0;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem(deviceKey, highScore);
        }

        this.add.rectangle(screenW / 2, screenH / 2, screenW, screenH, 0x000000, 0.4).setDepth(20);

        const overPanel = this.add.container(screenW / 2, screenH / 2);

        const panelBg = this.add.rectangle(0, 0, 540, 320, 0x000000, 0.35)
            .setStrokeStyle(3, 0xffffff, 0.4);

        const title = this.add.text(0, -90, '😿 GAME OVER', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 6
        }).setOrigin(0.5);

        const scoreGame = this.add.text(0, -10, `Skor : ${score}`, {
            fontSize: '40px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5
        }).setOrigin(0.5);

        const highGame = this.add.text(0, 45, `High Score : ${highScore}`, {
            fontSize: '30px',
            color: '#ffe082',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        const restartBtn = this.add.text(0, 120, 'MAIN LAGI', {
            fontSize: '30px',
            fontStyle: 'bold',
            backgroundColor: '#7ed957',
            color: '#ffffff',
            padding: { left: 28, right: 28, top: 12, bottom: 12 }
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

        restartBtn.on('pointerover', () => {
            restartBtn.setScale(1.05);
            restartBtn.setStyle({ backgroundColor: '#95e06c' });
        });

        restartBtn.on('pointerout', () => {
            restartBtn.setScale(1);
            restartBtn.setStyle({ backgroundColor: '#7ed957' });
        });

        restartBtn.on('pointerdown', () => {
            location.reload();
        });

        overPanel.add([panelBg, title, scoreGame, highGame, restartBtn]);
        overPanel.setDepth(21);
    }
}