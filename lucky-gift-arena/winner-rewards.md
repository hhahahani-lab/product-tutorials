# Lucky Arena｜中奖推送与装扮奖励

沿用[幸运礼物延伸活动 PRD](PRD.md) 的小时榜排名、奖池结算和冠军个人到账通知。**轮空时不推送，也不发装扮。**

[设计素材包](winner-assets.zip)含横幅、公屏卡片和 Arena King 徽章。

## 一、中奖横幅与公屏卡片

**本期仅推送中奖横幅。** 每轮 Top1 的金币实际到账后，向**活动范围内的所有视频直播间和语聊房**各推送 1 条中奖横幅。

**公屏卡片延后实现。** 当前客户端是否支持活动公屏卡片待确认。后续上线后，按横幅相同的时机和范围，每轮向每个房间推送 1 张卡片。

Lucky Arena 中奖横幅和公屏卡片均不受[房间中奖特效设置](../features/room-toolbar/PRD.md)中的 Win Banners 和 Win Cards 开关控制。

### 横幅与公屏卡片共用文案

> Congratulations {nickname}! You are the Top1 of Lucky Arena {hour}! Win {number} {icon_coin}!

| 变量 | 取值 |
| --- | --- |
| `{nickname}` | 该轮 Top1 的用户昵称 |
| `{hour}` | 获奖轮次的开始时间（UTC+5），与 Ranking 小时标签一致，格式为 `HH:mm`。周六 00:00 结算的末轮显示 `23:00` |
| `{number}` | 该轮 Top1 实际到账的金币数，按千分位展示 |
| `{icon_coin}` | 金币图标，显示在金额后，与 Ranking 使用同一图标 |

## 二、Top1 装扮奖励

每轮整点结算时，Top1 除获得该轮全部奖池金币外，同时获得以下三件装扮，**每件有效期 1 天**。跨轮重复获得同一装扮时，按[活动奖励通用规则](../rules/activity-reward-common.md)累加有效期。

| 装扮 | ID |
| --- | --- |
| 头像框 |  |
| 徽章（Title）Arena King |  |
| 座驾 |  |
