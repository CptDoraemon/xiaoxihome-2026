# 全球行动 · Rush 新地图接入指南

使用 barrage 的地图可通过 `field.supportTarget(stage, team)` 返回一个附加目标，包含世界坐标 x、y、z 和可选的 kind，接在普通齐射末尾。地图负责避开出生点、交互点和占领区域。共享预警和飞行时序在落弹时调用 `field.barrageImpact(target, team)`，普通弹也会触发。局部破坏复用 destruction、panels 和导航缓存更新。

可选 `field.finale={duration,camera}` 在战报前冻结模拟。camera 接收 0 到 1 的进度，返回观察镜头，绘制时从 m.finale 读取进度。开启减少动态效果时跳过。

## 连续推进与小队行为

第二处目标引爆当帧启用下一区的双目标、增援和部署点。保持玩家视角，无整备倒计时。攻方继续前进，存活守军可继续交火或自行撤退。保留双方位置、朝向、当前输入、交火对象、倒地救援计时、烟幕、在途弹和场上物件。小队命令更新到下一区，Bot 从下一次决策开始响应。地图边界须容纳已开放区域。

已阵亡或正在等待部署的守方移到新后方部署组，沿用原定复活时刻。后续死亡使用新部署组。攻方存活者照常推进，死亡后按新开放的部署位置和票数复活。开场演出只执行一次。

共享 [Bot 行为](../packages/scene/src/global/rush-tactics.js) 按小队分配两处目标。守方优先分散到可达的掩体后蹲守。每个安装警报立即调集最多六名可用步兵，两人负责拆弹和替补，其余掩护，每秒补缺。攻方按两人一组轮换短停和长停，安装后转向守引信。烟雾用于推进和反击，破片雷投向远离友军的敌人。地图需提供分散的备用站位和可通行路线。

**接口基线 v3 · 分区双目标爆破 · 共享规则**　[共享地图规范](global-action.md) · [星堡围城 PRD](global-action-starfall.md) · [共享规则](../packages/scene/src/global/rush.js) · [参考地图](../packages/scene/src/global/first-light.js)

## 可直接发给另一个 session 的任务

> 先读 AGENTS.md、plans/scene-rebuild.md 的当前交接、plans/global-action.md 和本文件。检查 git status、最新提交和工作树，确认 packages/scene/src/global/rush.js、rush-hud.js、air-assault.js、first-light.js 与 packages/scene/check-rush-map.mjs 都在当前工作区。按共享 Rush 接口开发新地图。先交付可以双方部署、Bot 自主推进、逐点结算的灰盒，再细化美术。复用共享回合、HUD、导航和可选防空炮。地图独立懒加载，禁止复制 First Light 战斗循环或在引擎按地图 ID 分支。保留同目录其他人的工作。完成后运行本文验收，报告双方结果、耗时、卡点和性能。只做本地开发，未经要求不发布。

**工作区提醒**　这些模块目前是本地工作树改动。另一个 session 请优先打开同一仓库 C:\dev\xiaoxihome-2026。独立 worktree 或只拉 main 可能缺文件。先确认共享模块存在，避免另造一套。若同时开发，地图文件用独立前缀，协调 maps.js、地形坐标带和共享模块改动。每张图使用自己的构建目录。

## 1　已经定下的规则

| 项目 | 当前实现 |
| --- | --- |
| 阵营 | 32 对 32，team 0 进攻，team 1 防守。场景 create 接收玩家阵营。所有目标初归守方 |
| 推进 | 依 stages 顺序开放分区。目标按分区编号，如 A1、A2，下一组为 B1、B2。可任选顺序或同步安装。两者均炸毁才占领，最后一区占领后攻方胜。站圈人数仅作统计 |
| 安装与拆除 | 步兵距离目标不超过 2.35 米、脚底高差小于 1.1 米并且无遮挡。攻方按住 E 安装 3 秒，随后独立倒计时 25 秒。守方按住 E 拆除 4 秒，成功后可以重新安装。松手、开火、离开或倒地会中断操作，每个目标同时只认一名操作者。引爆与拆除同帧时先引爆。已毁目标本局不可修复 |
| 票与波次 | 攻方 120 票，确认阵亡扣 1，倒地、获救、部署不扣。非终点奖励 70，上限 150。守方不限。阵亡等待后对齐模拟时钟上的攻 8 秒、守 10 秒波次 |
| 时间 | 首段 300 秒，非终点加 240 秒，最多保留 360 秒。推进时计时连续，仅开场可设倒计时 |
| 失败 | 票数归零立即判守方胜，即使已安装或同帧即将引爆。仅分区时间用完且仍有引信在走时进入加时，攻方暂停复活。若未占领且最后一枚引信被拆除或引爆，守方胜 |
| 可变内容 | 点数、方向、地形、部署位置、兵力与时长参数、地图特有事件。直升机、SAM、海面与四个目标仅为 First Light 的选择 |

局长 12–18 分钟、胜率 45%–55% 是 First Light 的平衡目标。各图独立配置票数与波次。旧版站圈胜率不能用于评价双目标规则。

## 2　最小可运行地图

在 packages/scene/src/global/ 新建自己的入口，例如 ridge-run.js。以下示例提供两阶段平地靶场，沿 +Y 推进。有意省略美术、掩体和特殊事件，用于检查接口。正式交付前补齐可读地标、出生遮挡、侧路和战术底图。

```js
import {bandWidth,registerLandscape} from './landscapes.js'
import {boxField} from './box-field.js'
import {gridNavigation} from './navigation.js'
import {clamp} from './config.js'
import {rush} from './rush.js'
import {rushStatus} from './rush-hud.js'
export {step} from './rush.js'

// 先全仓确认该带未被占用，再换成新地图的唯一编号。
const X=5*bandWidth
const floor=()=>4
const release=registerLandscape(X,{floor,dry:()=>true})
if(import.meta.hot)import.meta.hot.dispose(release)
const point=(dx,y)=>({x:X+dx,y})

function site(team,y){
  const pads=Array.from({length:32},(_,i)=>point((i%8-3.5)*3,y+(team?1:-1)*Math.floor(i/8)*2))
  return {...point(0,y),id:'HQ',name:team?'North':'South',hq:true,team,pads}
}
function stage(id,name,y){
  return {...point(0,y),id,name,floor:4,w:22,d:16,
    sites:[[site(0,y-27)],[site(1,y+25)]],
    targets:[-7,7].map(x=>({...point(x,y),z:4})),
    via:[-14,0,14].map(dx=>point(dx,y-13)),
    posts:[-7,0,7].flatMap(dx=>[-4,4].map(dy=>point(dx,y+dy)))}
}
export function create(options={}){
  const view={x:X,y:0,halfWidth:36,halfLength:80,
    scale:(w,h,z=1)=>Math.min(w/85,(h-40)/160)*z,miniScale:w=>w/90}
  const field=boxField({...view,floor,boxes:[],area:(dx,y)=>Math.abs(dx)<32&&Math.abs(y)<76})
  field.nav=gridNavigation({...view,floor,clear:field.clear})
  Object.assign(field,{view,floor,status:rushStatus,
    brief:team=>team?'Hold E to disarm.':'Hold E to arm both targets. Guard the charges.',
    constrain(a,p){
      a.x=clamp(a.x,X-31,X+31)
      a.y=clamp(a.y,-71,p.y+35)
    },
    terrain:{customGround:true,customFlags:true,
      build(g){g.box(X,0,2,64,152,4,0x556b62)}
    }})
  return rush(options,field,[stage('A','Gate',-36),stage('B','Yard',36)])
}
```

在 [maps.js](../packages/scene/src/global/maps.js) 的数组中加入一个描述对象。id、文件名、展示名称和坐标带都要按新地图改。不要把测试示例作为正式地图提交。

```js
{id:'ridge-run',name:'Ridge Run',mode:'Rush',players:'32 vs 32',region:'Highlands',
  vehicles:false,antiAir:false,art:'harvest',detail:'Seize the gate, then the yard.',
  load:()=>import('./ridge-run.js')},
```

可进入载具或有人操作 SAM 时把 vehicles 设为 true。antiAir 控制单兵防空装备选择，基础 Rush 使用步兵反载具装备。自定义选图插画只放轻量 SVG，避免从选图页静态导入地图。

## 3　接口与边界

| 接口 | 地图作者要提供的内容 |
| --- | --- |
| create(options) | 每次构造全新 field、stages 和可变对象。原样传入 team、role、level、base、random。菜单与实战分别创建对局，使用 base.id 匹配，不能比较上局对象引用 |
| rush(options,field,stages,tuning) | 返回 m。直接导出共享 step，禁止再次调用 roundStep 或自行推进 m.t。固定步长 1/60 秒 |
| stage | 唯一 id、name、世界坐标 x/y、绝对楼层高 floor、矩形全宽 w 和全深 d、sites、posts、targets。p.i 由引擎生成。a.z 为相对地面高度，楼层判定用 altitude(a) |
| targets | 两个世界坐标 {x,y,z}，z 为绝对地面高度，间距至少 5 米。地图保证双方可达。共享模块 rush-targets.js 生成目标模型和运行状态，读 armedAt、detonate、destroyed、operator 和 elapsed。回放独立保存目标外观 |
| sites[team] | 非空部署组数组。每组含 id、name、team、hq:true、x、y、非空 pads。候选点应容纳同波人数，离敌方入口有遮挡，不能放进未开放区。引擎按距离择优，地图仍需提供安全后备位置 |
| attackClearance | 可选，默认 0。仅供允许回到已占区的地图启用。攻方复活时若选定组没有达到敌距要求的空位，先查同区另一侧，再逐区回退。若各组均受压，取最佳可用落点。不会移动幸存者或延长波次。星堡设为 12 米。 |
| field.assignSite(a,p,list) | 可选，自动部署或后方待复活选点时从当前阵营 list 返回一组，例如星堡为每座高台派一名守军。返回空值或其他阵营、阶段的对象会回退到默认轮询。玩家显式选取的可用部署点优先。连续推进中不迁移存活角色 |
| reinforcements / reserveCap | 可选，设在**即将进入**的阶段。上个点被攻下后，攻方获得本阶段 reinforcements 票，结算上限为本阶段 reserveCap。缺省分别使用 tuning.bonus 和 tuning.cap。第一段直接使用 tuning.tickets。防守方不受影响 |
| posts 和 via | posts 是圈内分散的步兵站位，通路不能被碰撞体封死。via 可省略，默认按进攻方递增 Y 经过各路途经点。左右或折返推进时实现 field.approach(a,p,lane)，返回下一途经点，返回空值则直达圈内 |
| field.constrain(a,p) | 角色移动后约束当前战区。boxField 的 area 仅用于 clear 等查询，无法代替移动边界。门墙需同时处理碰撞、视线、投射物和美术。开关路后刷新 nav.invalidate() |
| rush 第四参数 briefing | 可选的开局规划秒数，默认 0，不能大于 intro。只适合部署结束后落点已固定的地图。按单位顺序分批调用 think，保留首批输入，倒计时结束才执行移动与射击。后续在同一决策周期内错开两队更新。会改变随机数消耗顺序和 Bot 行为，接入后重测平衡。 |
| field.insert(m) / captured(p) / afterStep(m,dt,staging) | 可选。开场部署每步调用 insert，非零 intro 才生效。captured 在原目标锁定后触发，含终点。afterStep 在占领结算后执行，适合炮位、支援和事件计时。已有回调要组合，避免覆盖 |
| m.rush | index 从 0 起，secured 为占领区数，progress 由已毁数除以 2 得到。time 为剩余秒，until 为开场倒计时截止的模拟时刻。当前双目标为 m.flags[m.rush.index].targets |
| HUD 与地图 | status:rushStatus 替代征服计分，objectives 和 orders 由引擎更新。backdrop 画战术图。terrain.draw 也会在回放中运行，回放快照未必有 m.rush，优先读 flags 的 owner 和车辆快照 |

tuning 可按需传入 {intro:0,tickets:120,bonus:70,cap:150,seconds:300,extra:240,maxTime:360,waves:[8,10],arm:3,disarm:4,fuse:25}。时间单位是秒，波次和交互时长必须为正。

## 4　可选的可摧毁 SAM

独立地图只需要从 air-assault.js 导入 samBattery。下例插入 create 内，替换示例最后的 return rush(...)。炮位坐标仅作示范。该例没有空中目标，接入自己的敌方飞行载具后才会自动交火。

```js
const m=rush(options,field,[stage('A','Gate',-36),stage('B','Yard',36)])
const battery=field.battery=samBattery(m,[
  {...point(-24,-35),label:'L'},{...point(24,-35),label:'R'}
],{team:1,respawn:45,damage:{at:50,Rockets:25}})
field.afterStep=(match,dt)=>{
  battery.update(match.rush.secured===0,match.vehicles,dt)
}
return m
```

- 调用 update(enabled,targets,dt) 每个模拟步一次，首个 false 永久停机。要守到 B 失守用 secured < 2。不要在开场时临时传 false。暂停时不调用 step。
- targets 传允许交战的飞行载具，排除受保护的运输机。无人时自动防空，守军可用 E 接管。每座炮独立耐久、装填、摧毁、复原。占点与复原同帧时永久停机优先。重开重新创建炮组。
- 炮座用固定碰撞和残骸表现。managed 载具跳过默认 drive，由创建者调用 update。不要给所有地图的 aa 一律套用这些规则。要复用整套索降和护航时，参考 First Light 对 airAssault 的调用，勿重复创建第二套 SAM。

## 5　交付前验证

从仓库根目录执行。将 ridge-run 换成新图 id。Windows PowerShell 无 npm 时可直接使用 node。

```powershell
node packages/scene/check-rush-map.mjs ridge-run
node packages/scene/check-rush.mjs --round
node packages/scene/check-rush-targets.mjs
node node_modules/vite/bin/vite.js build --outDir .handoff-tmp/ridge-run-build
$env:GLOBAL_BUILD='../../.handoff-tmp/ridge-run-build'
node packages/scene/check-global.mjs --built
node packages/scene/check-training.mjs
node packages/scene/check-metro.mjs
node packages/scene/check-steel.mjs
```

另运行 `node packages/scene/check-rush-tactics.mjs` 验证分散站位、拆弹响应与投掷物。运行 `node packages/scene/check-rush-continuity.mjs`，验证连续推进中的镜头关联角色、交战、倒地、烟雾和后方复活。第一条按地图 id 独立加载，检查双方、候选位、路径和开战两秒。第二条专门回归 First Light，不能代替新图自己的完整 Bot 局。给新图补确定性测试，覆盖正常逐点、跨层不计数、加时、阵亡票、转场换出生点、重开、双方完整对局。检查游戏与每张可选地图仍独立按需加载。

性能验收按[集显测试流程](global-action.md#集显性能测试)。现有 check-intel.mjs 的 rush 参数专测 First Light，其他地图应添加独立场景入口并核对输出地图名、实际 WebGL 设备和工作负载。禁止把旧图数据当作新图成绩。
