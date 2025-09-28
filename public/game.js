// Basic Phaser 3 side scroller. ← → move, ↑/SPACE jump (double jump)
const WIDTH = 960, HEIGHT = 540;
const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: WIDTH,
  height: HEIGHT,
  physics: { default: "arcade", arcade: { gravity: { y: 1400 }, debug: false } },
  scene: { preload, create, update }
};
let cursors, player, platforms, camera, jumpCount = 0, canDoubleJump = true;
new Phaser.Game(config);

function preload() {
  const g1 = this.add.graphics(); g1.fillStyle(0xffffff,1); g1.fillRect(0,0,32,48); g1.generateTexture("player",32,48); g1.destroy();
  const g2 = this.add.graphics(); g2.fillStyle(0x3a3f5a,1); g2.fillRect(0,0,64,32); g2.generateTexture("ground",64,32); g2.destroy();
  const sky = this.add.graphics(); const skyW=1920, skyH=1080, top=0x1b1e2b, bot=0x2f3651;
  for (let y=0;y<skyH;y++){const c=Phaser.Display.Color.Interpolate.ColorWithColor(
    Phaser.Display.Color.IntegerToColor(top), Phaser.Display.Color.IntegerToColor(bot), skyH, y);
    sky.fillStyle(Phaser.Display.Color.GetColor(c.r,c.g,c.b),1); sky.fillRect(0,y,skyW,1);}
  sky.generateTexture("sky",skyW,skyH); sky.destroy();
}

function create() {
  const levelWidth = 4000; this.physics.world.setBounds(0,0,levelWidth,HEIGHT);
  const bg = this.add.image(0,0,"sky").setOrigin(0,0); bg.setScrollFactor(0.4);
  platforms = this.physics.add.staticGroup();
  for (let x=0;x<levelWidth;x+=64) platforms.create(x+32, HEIGHT-16, "ground").refreshBody();
  addPlatform(this, 400,420,6); addPlatform(this, 900,360,4); addPlatform(this,1400,300,5);
  addPlatform(this,2000,260,7); addPlatform(this,2700,340,5); addPlatform(this,3300,400,6);
  player = this.physics.add.sprite(80,200,"player"); player.setCollideWorldBounds(true);
  player.setDragX(1200); player.setMaxVelocity(450, 1000);
  this.physics.add.collider(player, platforms, ()=>{ jumpCount=0; canDoubleJump=true; });
  camera = this.cameras.main; camera.setBounds(0,0,levelWidth,HEIGHT); camera.startFollow(player,true,0.12,0.12);
  cursors = this.input.keyboard.createCursorKeys(); this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  const text = this.add.text(16,16,"← → move | ↑ / SPACE jump (double jump)",{fontFamily:"monospace",fontSize:"16px",color:"#ccccff"}); text.setScrollFactor(0);
}

function update() {
  const accel=1600, jumpVel=-560;
  if (cursors.left.isDown) player.setAccelerationX(-accel);
  else if (cursors.right.isDown) player.setAccelerationX(accel);
  else player.setAccelerationX(0);
  const onGround = player.body.blocked.down || player.body.touching.down;
  if (Phaser.Input.Keyboard.JustDown(cursors.up) || Phaser.Input.Keyboard.JustDown(cursors.space)) {
    if (onGround){ player.setVelocityY(jumpVel); jumpCount=1; }
    else if (jumpCount===1 && canDoubleJump){ player.setVelocityY(jumpVel); jumpCount=2; canDoubleJump=false; }
  }
}

function addPlatform(scene, startX, y, tiles) {
  const group = scene.physics.add.staticGroup();
  for (let i=0;i<tiles;i++) group.create(startX + i*64 + 32, y, "ground").refreshBody();
  platforms.addMultiple(group.getChildren());
}
