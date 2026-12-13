# DINGHE｜Happy Wan 人物补拍

[打开首帧与提示词页面](https://richardhou-01.github.io/dinghe-atelier/production/happy-wan/) · [查看正片](../../assets/films/campaign.mp4)

目前银链开场采用了三维运镜样片 [Graphite · 5s](https://richardhou-01.github.io/dinghe-atelier/assets/films/graphite.mp4)，用已有造型图做三维投影，头颈和镜头有小幅运动，链条上的镶座和锆石单独渲染。西装和夜景仍用灯光变化。以下提示可用于后续人物补拍。

开场先用 [01 首帧](references/graphite.png)。选图生视频、横屏 16∶9、5 秒、低运动幅度。如果有独立人物参考栏，再放 [模特 A 设定图](references/casting-a.png)。只有一个上传位时仅上传首帧。多宫格设定图不要作为首帧。

## 可直接粘贴的开场提示词

> One continuous 5-second luxury jewelry campaign shot, 16:9. Keep the exact adult model, braids, black jacket and graphite backdrop from the reference. An 85 mm portrait lens, camera locked off. Hold still for half a second. As he inhales, his chin rises two degrees and settles. A narrow silver reflection travels from his jaw to three stones at his collar. Preserve one single row of equally sized 4 mm round clear cubic zirconia stones in silver four-prong settings. Keep the necklace in natural contact with the skin, the left half of the frame clear and the last half second still. No second chain, altered face, floating stones, text, logos or cuts.

## 分镜与附件

| 镜头 | 首帧 | 可选人物参考 | 详细提示和负向词 |
| --- | --- | --- | --- |
| 01 银链开场 | [graphite.png](references/graphite.png) | [A](references/casting-a.png) | [01](prompts/01-graphite.txt) |
| 03 西装侧光 | [concrete.png](references/concrete.png) | [B 单人近照](references/casting-b-portrait.png) | [03](prompts/03-concrete.txt) |
| 09 金链夜景 | [night-v2.png](references/night-v2.png) | [A 单人近照](references/casting-a-portrait.png) | [09](prompts/09-night.txt) |
| 04 爪镶微距 | [facet.png](stills/facet.png) | 无 | [04](prompts/04-facet.txt) |
| 05 银链弧线 | [arc.png](stills/arc.png) | 无 | [05](prompts/05-arc.txt) |

03 号镜头保留原来的黑白首帧。有人物参考栏时，单独上传 B 单人近照。[四角度对照图](references/casting-b.png)供核对不同角度的五官和表情，另有[旧版八格图](references/casting-b-v1.png)和[两张参考图的制作提示词](prompts/casting-b.md)。

[09 金链夜景](https://richardhou-01.github.io/dinghe-atelier/production/happy-wan/?shot=09) 使用门厅暖光版。首帧用横版或竖版中的一张，尾帧留空。有独立人物参考栏时，再放 A 单人近照。画面以首帧的黑夹克和金链为准。保留了[原横版](references/night.png)、[原竖版](portrait/night.jpg)和[图片制作提示词](prompts/casting-a.md)供对照。

先保留 04 和 05 的现有三维渲染，优先补拍三个模特镜头。用[实拍图](stills/source-photo.webp)核对单排等径锆石、金属颜色和四爪镶座。竖屏另用[竖版构图说明](prompts/00-mobile.txt)。[时间表](timeline.csv)列出全部 12 镜。

## 复剪

每个镜头在正片中占 3 秒，共 72 帧。将通过验收的视频放在本目录下的 `replacements/` 中，分别命名为 `01-graphite.mp4`、`03-concrete.mp4`、`09-night.mp4`。五秒素材默认取中间三秒。开场、眼神和链条要稳定，检查换脸、断链、穿模和多出一条链的情况。

安装 Python 3.9 或更高版本和带 ffprobe 的 FFmpeg。执行 `python3 rebuild.py`，输出 `DINGHE-Reedit.mp4`。脚本优先使用完整剪辑包内的 `shots/`、`audio/score36.wav`，保留 1080p 母版。只下载代码仓库时，脚本会复用网页成片及其配乐，输出 720p。原片不动。同名重剪结果会被覆盖。

## 同步五个网页版本

横版和竖版可以分批制作。横版按上表命名，竖版文件名在扩展名前加 `-vertical`，例如 `01-graphite-vertical.mp4`。建议统一生成 5 秒。网页首屏需要比正片更长的原始镜头，01 横版至少 4 秒，03 横版至少 3.5 秒，09 横版和竖版均至少 3 秒。

在本目录执行 `python3 render_web.py`。脚本读取 `replacements/` 下的同名 MP4，并在 `exports/` 输出预览文件与 `cuts.csv` 替换记录。未提供的镜头沿用现版。脚本保留产品镜头、落版与原有配乐时序。重新运行会更新同名预览，不改动网站和原片。

| 版本 | 时长 | 人像位置 |
| --- | --- | --- |
| campaign.mp4 | 36 秒 | 0–3、6–9、24–27 秒 |
| hero.mp4 | 10 秒 | 0–4、6.5–10 秒 |
| hero-compact.mp4 | 8 秒 | 0–3、5–8 秒，4∶5 |
| hero-mobile.mp4 | 8 秒 | 0–3、5–8 秒，9∶16 |
| social.mp4 | 21 秒 | 0–3、6–9、12–15 秒，9∶16 |

竖版首帧中，[01 石墨](portrait/graphite.jpg)和[03 侧光](portrait/concrete.jpg)来自已发布的 21 秒社媒剪辑。[09 夜景](portrait/night-vertical-v2.png)使用新版门厅构图。9∶16 优先使用竖拍，4∶5 优先按领口位置裁横拍。09 缺少竖版时按新横版的构图取景，中心在距左边 44% 处。请核对移动画面的项链弧线和眼睛位置。验片后将通过检查的 MP4 同名覆盖到网站的 `assets/films/`，用 `node verify.mjs` 复查再发布。勿把原始替换片和临时预览提交到公开仓库。
