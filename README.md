# dsh-Tipsy-Drift

酒鬼女神贴边巡游——一个 DeepSeek Harness 桌面宠物插件。她会沿着 DSH 窗口四边探头巡游：左键点一下会拉长压扁，右键可以调速、让自己静止，或者开关循环背景音乐。

![探头预览](previews/probe.webp)

![拉长压扁预览](previews/squash.webp)

## 玩法

- 女神沿窗口四边巡游，约 26 秒一圈。左键点击会播放约 1 秒的拉长压扁动作。
- **右键点击人物**打开设置；也可以在触屏上长按约半秒，或聚焦人物后按菜单键 / `Shift+F10`。菜单打开时巡游暂停，点菜单外部或按 `Esc` 关闭。
- 速度有 `静止`、`0.5×`、`0.75×`、`1×`、`1.5×`、`2×` 六档。选「静止」会停在当前位置，左键动作结束后仍停在原处；重新选一个倍速即可从原地继续巡游。
- 背景音乐默认关闭，由菜单里的「♫ 背景音乐」开关控制，循环播放、音量 28%。
- 开启系统的「减少动态效果」时，巡游会暂停，人物仍可打开菜单；左键动作仍可播放。
- 停用插件会同时停止动画和音乐。

## 安装

需要 DSH `0.3.0-rc.1` 或兼容的更新版本。仓库根目录本身就是插件包，已包含构建好的 `client.js`，不需要先运行构建。

### 通过 GitHub 安装

在 DSH 插件管理器中添加这个仓库：

```text
https://github.com/YUsaltyfish/dsh-Tipsy-Drift
```

或使用 DSH CLI：

```bash
dsh plugin --profile <你的 profile> add github:YUsaltyfish/dsh-Tipsy-Drift
```

安装或更换插件版本后，按 DSH 提示重新加载或重启对应 profile。

### 离线安装

从 GitHub Releases 下载 `dsh-Tipsy-Drift-1.1.1.zip`，解压后选择包含 `package.json` 的目录安装。

## 操作速查

| 操作 | 效果 |
| --- | --- |
| 左键点击人物 | 播放一次拉长压扁动作 |
| 右键点击人物 | 打开速度 / 背景音乐菜单 |
| 触屏长按约半秒 | 打开设置菜单 |
| 聚焦后按菜单键 / `Shift+F10` | 打开设置菜单 |
| `Esc` | 关闭菜单并继续巡游 |
| 速度 → 静止 | 原地停留，互动和音乐仍可用 |
| 速度 → 0.5× / 0.75× / 1× / 1.5× / 2× | 从当前位置继续巡游 |
| 背景音乐开关 | 开关循环 BGM |

## 开发与构建

运行环境：Python 3、PyAV、NumPy、Pillow。`build.py` 会从 `sources/` 重新提取透明动画、生成预览和图标，把素材内嵌进 `client.js`，并在 `dist/` 生成可安装 ZIP。

```bash
python -m pip install av numpy pillow
python build.py
```

如果只修改了客户端逻辑，也可以先改 `client.source.js` 再运行构建；不要直接手改生成的 `client.js`。插件运行时不读取 `sources/`、桌面或聊天内容。

目录结构：

```text
.
├── package.json            DSH 插件清单
├── cordis.patch.yml        插件注册配置
├── index.js                Host 侧空入口
├── client.source.js        客户端源码
├── client.js               构建产物（已内嵌素材）
├── locale/                 中文、英文界面文案
├── icon.png                插件图标
├── build.py                构建脚本
├── previews/               两段动画预览
├── sources/                原始动作视频与音乐
└── dist/                   构建出的 ZIP（不提交）
```

## 验证范围

- 已在 DSH `0.3.0-rc.1` 的本机桌面 profile 中安装并启用，插件名为 `dsh-Tipsy-Drift`
