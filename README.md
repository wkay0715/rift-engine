# rift-engine · V7 Final
裂隙引擎 · 机甲弹幕射击游戏（最终版）

[直接开玩](https://wkay0715.github.io/rift-engine/) · [游戏源码](src/) · [回归测试](tests/)

推荐使用桌面 Chrome。下载根目录的 `index.html` 可以离线玩。网页与本地文件可能使用不同的存档，换设备或路径前可在车库按 X 导出 JSON 备份，按 I 导入。

## 五境远征

- 主菜单按 **A / D**、左右方向键或点击机甲选择白隼或幽影。按 **Enter** 或点击 **开始游戏** 开始连续战役。数字 **1 至 5** 分别直达轨道铸造场、冰封空间站、废土机械城、深空舰队和裂隙坟场，单关挑战独立结算。
- WASD 移动，自动锁敌开火。空格冲刺吸收敌弹，满能量按 E 反击。选卡时按 1 至 3。战斗中按 Esc 暂停，再按 Q 返回主菜单。主菜单按 G 进入机甲车库，按 V 续关。
- 左下角可开启主菜单和车库共用的《待命轨道》。五关各有独立配乐，按 L 切换音乐，M 切换全部声音，F 切换全屏。
- 最终首领零界看守有三个阶段。击毁相位锚可中断切线，击碎全部镜像可让核心暴露。最后一阶段虚空环交替扩散、收缩，走缺口或在即将被击中时冲刺反制。
- 击败零界看守后进入归航演出。按 Enter 查看战报，P 保存 PNG，G 进入车库，Q 返回主菜单。在战报页按 Enter 可开始新战役或重试单关。

## 从源码重建

下载并解压整个仓库，或用 Git 克隆。安装 Node.js 22 或更新版本，在仓库根目录运行以下命令。构建只依赖 Node.js。

```sh
node src/build.cjs
node tests/check.cjs --compare
```

构建会按 `src/game.json` 的顺序拼接模块，将地图、配乐和音效嵌入 `src/stage.html`，生成 `outputs/Rift-Engine-V版本号.html`。第二条命令逐字节核对它与根目录的 `index.html`。修改代码后可直接打开新生成的 HTML 试玩。

战役流程见 `src/campaign.js`，战斗逻辑见 `src/battle.js`、`src/encounter.js`、`src/frost.js` 和 `src/v6.js`，地图与首领绘制见 `src/worlds.js` 和 `src/v6Art.js`，本地存档见 `src/save.js`，配乐和归航战报见 `src/music.js`、`src/epilogue.js`。

## 运行测试

构建后安装 Playwright，并确保本机已安装桌面 Chrome。用 Edge 时将环境变量 `CHANNEL` 设为 `msedge`。

```sh
npm install --no-save --package-lock=false playwright
node tests/check.cjs
```

测试包含战斗逻辑、两台机甲的完整战役回放和键鼠操作。回放会加速推进游戏时间，使用独立的离线浏览器上下文。


