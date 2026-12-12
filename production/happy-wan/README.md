# DINGHE｜Happy Wan 人物补拍

开场先用 [01 首帧](references/graphite.png)。选图生视频、横屏 16∶9、5 秒、低运动幅度。如果有独立人物参考栏，再放 [模特 A 设定图](references/casting-a.png)。只有一个上传位时仅上传首帧。多宫格设定图不要作为首帧。

## 可直接粘贴的开场提示词

> One continuous 5-second luxury jewelry campaign shot, 16:9. Keep the exact adult model, braids, black jacket and graphite backdrop from the reference. An 85 mm portrait lens, camera locked off. Hold still for half a second. As he inhales, his chin rises two degrees and settles. A narrow silver reflection travels from his jaw to three stones at his collar. Preserve one single row of equally sized 4 mm round clear cubic zirconia stones in silver four-prong settings. Keep the necklace in natural contact with the skin, the left half of the frame clear and the last half second still. No second chain, altered face, floating stones, text, logos or cuts.

## 分镜与附件

| 镜头 | 首帧 | 可选人物参考 | 详细提示和负向词 |
| --- | --- | --- | --- |
| 01 银链开场 | [graphite.png](references/graphite.png) | [A](references/casting-a.png) | [01](prompts/01-graphite.txt) |
| 03 西装侧光 | [concrete.png](references/concrete.png) | [B](references/casting-b.png) | [03](prompts/03-concrete.txt) |
| 09 金链夜景 | [night.png](references/night.png) | [A](references/casting-a.png) | [09](prompts/09-night.txt) |
| 04 爪镶微距 | [facet.png](stills/facet.png) | 无 | [04](prompts/04-facet.txt) |
| 05 银链弧线 | [arc.png](stills/arc.png) | 无 | [05](prompts/05-arc.txt) |

先保留 04 和 05 的现有三维渲染，优先补拍三个模特镜头。用[实拍图](stills/source-photo.webp)核对单排等径锆石、金属颜色和四爪镶座。竖屏另用[竖版构图说明](prompts/00-mobile.txt)。[时间表](timeline.csv)列出全部 12 镜。

## 复剪

每个镜头在正片中占 3 秒，共 72 帧。将通过验收的视频放在本目录下的 `replacements/` 中，分别命名为 `01-graphite.mp4`、`03-concrete.mp4`、`09-night.mp4`。五秒素材默认取中间三秒。开场、眼神和链条要稳定，检查换脸、断链、穿模和多出一条链的情况。

安装 Python 3.9 或更高版本和带 ffprobe 的 FFmpeg。执行 `python3 rebuild.py`，输出 `DINGHE-Reedit.mp4`。脚本优先使用完整剪辑包内的 `shots/`、`audio/score36.wav`，保留 1080p 母版。只下载代码仓库时，脚本会复用网页成片及其配乐，输出 720p。原片不动。同名重剪结果会被覆盖。

更换网页正片前先核看成片，再压制为 H.264、yuv420p、faststart 的 `assets/films/campaign.mp4`。桌面和手机首屏用单独的无声循环。桌面剪 01、04、03，依次取 4、2.5、3.5 秒。手机依次取 3、2、3 秒。注意标题所在一侧的反差。
