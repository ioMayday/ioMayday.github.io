---
title: 把重复劳动交给脚本
date: 2026-09-12
category: 效率工具
tags: [Python, 自动化]
author: 来知晓
description: 判断一件事值不值得脚本化，不看它有多难，而看它会不会反复出现。
---

# 把重复劳动交给脚本

<div class="post-meta">
  <span>作者：来知晓</span>
  <span>2026-09-12</span>
  <span class="post-meta__category">效率工具</span>
  <span class="post-meta__tags">#Python #自动化</span>
</div>

有些工作单次只要几分钟，但一周做十次，一年就是几十个小时。脚本的价值不在于技术含量，而在于**把注意力从重复动作里解放出来**。

## 什么时候该写脚本

我的判断很简单：

- 同样的操作今天已经做了第三遍；
- 操作步骤固定，输入输出清晰；
- 出错成本不高，或者出错后容易发现。

满足前两条就值得写。第三条决定要不要加校验，而不是决定写不写。

::: warning 别过度设计
一次性任务就写一次性的脚本。为了「以后可能复用」提前抽象出三层配置和插件系统，通常会在真正复用之前先把自己劝退。
:::

## 从一个小需求开始

假设有一批音频文件，需要统一转成 16 kHz 单声道 WAV。手动操作是打开软件、逐个导入、逐个导出；脚本只需要一行命令：

```bash
for f in raw/*.wav; do
  ffmpeg -i "$f" -ar 16000 -ac 1 "out/$(basename "$f")"
done
```

如果还要处理中文文件名、跳过已转换的文件、记录失败列表，用 Python 会更清楚：

```python
from pathlib import Path
import subprocess

src = Path("raw")
dst = Path("out")
dst.mkdir(exist_ok=True)

for audio in src.glob("*.wav"):
    target = dst / audio.name
    if target.exists():
        continue
    result = subprocess.run(
        ["ffmpeg", "-y", "-i", str(audio), "-ar", "16000", "-ac", "1", str(target)],
        capture_output=True
    )
    if result.returncode != 0:
        print(f"失败: {audio.name}")
```

这段代码没有多高明，但它把「检查是否已处理、调用工具、记录失败」这三件事固定了下来，下次直接运行即可。

## 工具应该放在哪里

我把常用脚本收在 [pytools](https://github.com/ioMayday/pytools) 里，按用途分成几类：

- `audio/`：音频格式转换、参数计算、批量处理；
- `utils/`：文件与目录处理、数据整理等通用能力；
- `demo/`：验证想法的小实验，允许粗糙，允许被丢弃。

分类不代表必须精致。相反，**先让脚本跑起来，再决定要不要留下**。留下来的那些，才值得整理成可复用的函数。

## 一个小习惯

每次写完脚本，在文件开头留一行用途说明和一句示例命令。三个月后再打开，你会感谢当时的自己。

自动化的收益往往不是立刻可见的。它真正节省的，是那些被打断后重新进入状态的切换成本。把这类成本降下来，才有更多整块时间留给真正需要思考的事。
