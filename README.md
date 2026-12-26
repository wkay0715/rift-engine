# rift-engine · V7 Final
裂隙引擎 · 机甲弹幕射击游戏（最终版）

[直接开玩](https://wkay0715.github.io/rift-engine/) · [游戏源码](src/) · [回归测试](tests/)

使用桌面 Chrome 或 Edge。按 1 或 2 选择机甲，回车出击。WASD 移动，自动锁敌开火，空格冲刺并吸收敌弹，满能量按 E 反击，Esc 暂停。下载根目录的 `index.html` 就可以离线玩。浏览器和本地文件的存档可能分开，换设备前可在车库导出存档。

## 从源码重建

下载并解压整个仓库，或用 Git 克隆。安装 Node.js 22 或更新版本，在仓库根目录运行以下命令。构建只依赖 Node.js。

```sh
node src/build.cjs
node tests/check.cjs --compare
```

构建会按 `src/game.json` 的顺序拼接模块，将地图和音效嵌入 `src/stage.html`，生成 `outputs/Rift-Engine-V版本号.html`。第二条命令逐字节核对它与根目录的 `index.html`。修改代码后可直接打开新生成的 HTML 试玩。

战役流程见 `src/campaign.js`，战斗逻辑见 `src/battle.js`、`src/encounter.js`、`src/frost.js` 和 `src/v6.js`，地图与首领绘制见 `src/worlds.js` 和 `src/v6Art.js`，本地存档见 `src/save.js`。

## 运行测试

构建后安装 Playwright，并确保本机已安装桌面 Chrome。用 Edge 时将环境变量 `CHANNEL` 设为 `msedge`。

```sh
npm install --no-save --package-lock=false playwright
node tests/check.cjs
```

测试包含战斗逻辑、两台机甲的完整战役回放和键鼠操作。回放会加速推进游戏时间，使用独立的离线浏览器上下文。


