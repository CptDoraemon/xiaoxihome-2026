# Toronto & Niagara · Three.js 场景设计指南

**v1.3 · 开发参考**　适用范围为浏览器端可探索世界、3D 资产和后续概念图。本文与 toronto 目录的 67 张已确认参考图配套使用。代码基线为 `toronto-202612135.js`，行号只适用于这份快照。

> **设计目标**　从湖面能认出岛，从广场能找到入口，进入建筑后能看懂下一步怎么走。缩到手机屏幕、关掉阴影与特效后，这三件事依然成立。

## 1　交付与判断依据

- **已确认**　用户最新修订决定空间关系和必备功能。已归档局部图决定造型、材质和局部布局。全景图决定相邻关系、整体色调与地标轮廓。近景为突出主体省略的桥、道路或设施仍保留在世界里。
- **实现基线**　从代码读取坐标、状态、交互和碰撞。改造允许重做外观。遇到冲突先记录差异，依照已确认设计同步更新可见模型、碰撞、相机和交互点。例如停车场按三车位、一座快充桩实现。
- **建议起点**　下文色值、数值预算、验收设备和降级顺序供评审。尚未在目标设备实测。遇到性能压力先简化材质和远景，保留轮廓、交通与可操作物。
- **实施顺序**　先搭岛岸、门洞、楼板和通行灰模，用主角走通。再对齐岛屿全景和玩家视角，最后增加灯光、植物、人物与特效。单一空间模型应能解释全部视角。

## 2　统一视觉语言

### 形体与材质

采用有体积感的 Low Poly 微缩城市。大形用清晰切面，中形靠材质色块分区，小形只留能识别用途的细节。树冠、岩岸、云和浪花能看出面块；人物脸、车身和玻璃轮廓保持连贯。避免像素格、写实照片纹理、密集刻线及全场统一硬三角切面。

| 视觉层 | 设计动作 | Three.js 实现建议 |
| --- | --- | --- |
| 地标 | 用轮廓和一处强调色识别建筑。缩到 320 px 宽仍能分清四岛 | 先做远景代理，保留塔尖、穹顶、双翼间隙和屋顶开合状态 |
| 立面 | 暖石、奶白结构、蓝玻璃。门洞真实可穿过，玻璃背后有纵深 | 重复窗格合批。远窗用不透明渐变和少量亮窗，近处才显示室内 |
| 地面 | 石板缝和水磨石细节低对比，路沿、台阶和门槛清晰 | 共享平铺贴图或顶点色。避免每块砖独立网格及共面闪烁 |
| 自然 | 树冠由几组大小不同的色块组成。花丛成团，近景才见花瓣 | 按区域实例化。远花坛换带颜色变化的低模，草地不逐根建模 |
| 人物 | 以角色转面和动作图为准。游客用于表达尺度、方向和活动 | 近景保留动作，远人使用少量姿态变体。球场看台用分区色块与稀疏动画 |
| 导视 | 用建筑本身的招牌、灯和铺地引导。电梯、爬梯与出口均需有可辨轮廓 | 文字重新排版成图集或缓存的 CanvasTexture。重要提示另有可读的 DOM 文本，不能只靠颜色 |

### 色彩与光

以下为 **sRGB 试色值**，用于统一新资产。最终以相同曝光下的游戏截图为准。

| 用途 | 色值 | 使用范围 |
| --- | --- | --- |
| 湖面深浅 | `#1679BE` · `#25C8D5` | 深水偏蓝，岸边偏青，反光沿太阳方向分布 |
| 暖石与木材 | `#EBD8C2` · `#BA7541` | 立面、步道与室内大面，留出高光余量 |
| 暗部与玻璃 | `#37465B` · `#246D96` | 栏杆、窗框和水族馆，避免大面积纯黑 |
| 暖光与樱花 | `#FFBC64` · `#F38FAE` | 灯具、花丛和塔身局部灯带 |
| 校园与球场 | `#C83D39` · `#2255A3` | 枫叶、校徽、队服和座椅等局部重点 |

默认展示用傍晚暖光、冷色湖面和有层次的阴影。全世界共用太阳方向、天空、雾和时间。向西可见落日，向东主要看余晖。场景切换不移动太阳。白天、夜晚各复查一次入口与台阶。烘焙遮蔽和局部暖色，避免把固定方向的日落长影画进底色。灯泡亮度用自发光，照在地面的光用顶点色或局部贴片。避免为每盏灯添加实时光源。

## 3　世界与动线

以现有项目 Y 向上、X 向东、负 Z 向北为基准。沿用世界单位，导入资产先与主角站姿、门高及台阶比对。不要凭透视插图反推精确尺寸。四岛俯视关系如下。

| 西 | 东 |
| --- | --- |
| 西北 · York University | 东北 · CN Tower |
| 西南 · City Hall | 东南 · Rogers Centre 和 Ripley’s Aquarium |

中心四通桥居中，俯视为 ∞ 形钢索结构，四端都要能走通。S 形木桥面与反向钢拱共同形成轮廓，22 根拉索在中部换边。两端拱脚落在岸上，玻璃栏杆在四处入口断开。主岛间水道窄，北方徒步岛距离更远。环线贴水，轨道嵌在路面，每岛一站，站台通过小桥接岛。单节 TTC 有轨电车，无受电弓。东西两处拱起供小船通过。验证船体、相机和桥底净空。

西北机场有两条交叉跑道、塔台和候机楼，接环路。正西的双车道与一股 GO 铁轨通过下沉入口进入水下，与西侧拱桥错开。西南码头接环路，渡轮往返南方湖心岛。北岛小屋正面向东，从东侧湖面回望能看见小屋和西方日落。

### Equinox 四通桥

[俯视图](toronto/central_bridge-equinox-2.webp)用于核对曲线方向、四个落点和两条短坡道。[斜视图](toronto/central_bridge-equinox-1.webp)用于核对钢拱高度感、拉索换边、玻璃护栏和灯带。画面经过旋转，按岛名判断方位。生成图中的拉索根数、木凳位置与接缝可能有偏差，建模以 `toronto-202612135.js` 第 1429–1612 行为准。

| 部位 | 代码基线与实现要点 |
| --- | --- |
| 主通道 | City Hall 至 CN Tower。XZ 基准端点为 (-6, -14) 与 (6, -28)，中心为 (0, -21)。单条 S 形木栈道不自交。桥宽 1.5，平台高 1.35，端部坡长 3.5，横向振幅 5.5，沿基线分 96 段。数值均用项目单位。 |
| 两条支路 | 从 City Hall 向 CN Tower，按主曲线参数 t = 0.315 接 Rogers Centre，t = 0.685 接 York。各支路分 8 段。护栏在接入处按两侧交点裁开，碰撞线同步断开。 |
| 钢拱 | 单根银色圆管，半径 0.22，最高点 Y = 10。平面偏移沿用 `BR_ARCH` 的反向曲线与拱脚偏移。拱脚位于两端岸上，与通行面分离。俯视时钢拱投影与桥面组成 ∞，交叉处不设桥墩或岔口。 |
| 拉索与细节 | 22 根直索沿跨度分布，按钢拱相对桥面的横向位置选边。锚点沿用原采样与法向计算。保留玻璃护栏、桥面两侧及钢拱下缘的灯带、两处外弯木凳。 |

**Three.js 实现建议**　以 `BR_EDGES` 同一组采样生成桥面、坡道和行走高度，`BR_RAILS` 与可见栏杆共用开口。拉索沿用单组 `LineSegments`，护栏立柱复用实例。低档可降低玻璃反射与灯带辉光，保留四个入口和主拱轮廓。

### 地点约束与参考图

下列文件与本文同级。方位以世界为准，画面左右取决于镜头。

| 场景 | 必须保留的关系 | 首选参考 |
| --- | --- | --- |
| 全图 | 四岛、桥、环线、外围目的地层次分明 | `overview.webp` |
| City Hall | 北侧市政厅 → TORONTO 字牌 → 长方形冰场。三道拱脚在冰外，西侧热狗摊背湖，东侧火焰花园。广场用无靠背石凳，火焰持续跳动 | `city_hall_island-overview-2.webp`、`city_hall_island-fire_garden-1.webp` |
| City Hall 室内 | 中央接待台、两翼独立电梯各达对应屋顶。横向扶梯到二层中央圆形议事厅，门外平台绕行，两塔后端留湖景 | `city_hall_island-lobby-1.webp`、`city_hall_island-second_floor_terrace-1.webp` |
| York | 秋色校园。喷泉与国旗在前，后门通湖岸花园。圆厅两侧先是玻璃楼梯间，再到各翼每层一间教室。三楼跨中庭视线同样先见楼梯间。两侧楼梯分别通往最外侧教室楼顶，中央圆厅及连接段屋顶不可通行 | `york_university_island-rear_garden-1.webp`、`york_university_island-third_floor_gallery-1.webp` |
| York 北侧停车场 | 面向湖，从左到右为单座快充桩、空位、银色 Model 3 | `york_university_island-parking_lot-1.webp` |
| CN Tower | 售票大厅 → 玻璃电梯 → Center Pod → 爬梯上露台 → 沿中央塔柱爬到 SkyPod。上舱开口紧贴柱脚。两舱间细柱轻微渐缩。岛上有花园和冰淇淋车 | `cn_tower_island-overview-1.webp`、`cn_tower_island-center_pod_patio-1.webp`、`cn_tower_island-sky_pod-1.webp` |
| Rogers Centre | 球场在东，水族馆在西。穹顶打开后收在本垒侧，从本垒看外场上方是天空。保留蓝色看台、比赛和计分板 | `rogers_centre_island-overview-1.webp`、`rogers_centre_island-stadium_interior-1.webp` |
| 水族馆 | 保留折面波浪屋顶、鲨鱼招牌、蓝玻璃、暖色入口与锦鲤池。入口两侧水母柱、左侧礼品架、右侧售票台。绕过中厅圆缸，经玻璃步行隧道到花园 | `rogers_centre_island-aquarium_front-1.webp` |
| 水族馆屋顶 | 从入口到后花园依次排列三段白色折面波浪屋面，每段嵌一排弧形蓝色天窗。立体鲨鱼固定在前檐，位于馆名字牌上方 | [rogers_centre_island-aquarium_rooftop-1.webp](toronto/rogers_centre_island-aquarium_rooftop-1.webp) |
| Niagara | 高湖流向低峡谷。两尊角色面朝上游，伸掌示停。从湖面看水向远处跌落，从峡谷看见瀑布正面和雕像背面 | `niagara_falls-falls_overview-3.webp`、`niagara_falls-falls_overview-1.webp` |
| 主角 | 固定身形、服饰和配色。跑步脚底不滑，坐姿对齐座面，爬梯手脚对齐横档 | `main_character-turnaround-1.webp` 及同前缀动作图 |

### 交通与岛屿细节

总览用于定位置，局部图用于定造型。按玩家站姿统一门高、座面与踏步。车辆外观和内景共用车门、车窗与驾驶位的定位点。图中的路线号、乘客和停放位置是示例。

| 场景 | 空间与外观 | 核对方式 |
| --- | --- | --- |
| TTC 环线 | 单向单车道，汽车与街车共用路面。全程只有一对嵌入式钢轨，经过西侧支路时轨道沿环线连续。单节红白车身，平顶无受电弓，右侧前后两组门，红座椅、黄扶杆与吊环 | 沿行驶方向看，驾驶位在左。每站车门对准站台，乘客能经小桥上岛 |
| 西部 GO 车站 | 出隧道的双车道接环线，接点在西侧拱桥以南。独立单轨线路沿下沉槽进入湖底。绿白双层列车只用一节，下层中央过道通往车端楼梯 | 在入口上方能看清路轨逐渐低于水面。车窗高度要能看到湖底 |
| 西北机场 | 保留交叉跑道、塔台和波浪顶候机楼。洲际客机为短机身、红色枫叶尾翼、翼下双涡扇，按小机场尺度缩放 | 以候机楼和跑道为比例参照，检查翼尖净空 |
| 南侧湖心岛 | 红白双层渡轮靠码头，步道经灯塔和绿地接跑道小桥。圆形停机坪放红白单座小飞机，透明泡形舱盖，两翼各一具三叶螺旋桨 | 机头无桨。保留风向袋和跑道边灯，能从渡轮走到飞机旁 |
| 北侧徒步岛 | 东岸红顶 A 字小屋面向木栈桥，环岛步道串联林地、内湖与高处。室内朝东看，左侧壁炉和书架，右侧单人床与电脑桌，中间留出通往栈桥的走道 | 从东侧水面向西看，玻璃立面、栈桥和日落同框 |

### 从湖底到噜妹头顶

1. **湖底段**　从西部车站驶向 Niagara，左侧双车道，右侧一股 GO 铁路，中间有低隔离带。直段和弯道保持这个顺序。深青色拱架与暖灯沿线重复，玻璃外依次布置碎石、水草、鱼群和远景岩坡。隧道内部干燥。
2. **入山段**　湖床抬高，外侧岩壁逐段包住玻璃。末端金属拱圈连接山体，随后换成裸岩内壁。路面、轨面与灯带连续，前方逐渐可见站台。参照 `niagara_falls-tunnel_transition-1.webp`。
3. **洞内终点**　面对洞口，左侧恰好三个车位，左一配 Tesla 超充。中央道路绕绿化岛掉头，右侧为单股尽头线和候车亭。步行通道绕过车挡连接站台、停车区与洞口。汽车止于洞内。
4. **崖壁观景台**　洞口石铺地平接半圆木平台，崖下设三角支撑。面向瀑布时左侧步道上山，回望洞口时步道在右。保留望远镜、长椅和步道标识。以 `niagara_falls-cave_lookout-3.webp` 确定距离，洞口与噜妹在同一侧近瀑山壁。
5. **区域地形**　从多伦多群岛一侧沿高湖面接近瀑布，浅滩过渡到草坡、针叶林和山脊。水在两尊雕像之间跌入低谷，下游河流沿峡谷延伸。面向下游时左为噜噜、右为噜妹，瀑布线紧贴噜噜右侧及噜妹左侧。反向取景时左右互换。
6. **登顶**　噜噜为实心雕像。沿崖步道抵达噜妹底座拱门，从脚部进入，楼梯穿过身体和头部。侧墙不开采光窗，以暖色壁灯照明。最后一段楼梯直接接入头顶木平台，末级与平台齐平，扶手在通道两侧收口。小橘子周围保留环形通路，靠瀑布侧能俯看落水线。剖视图的切面只用于说明内部，建模时外壳闭合，保留实际出入口。

## 4　Three.js 实现边界

### 沿用项目基线

| 快照位置 | 现状 | 新资产接入方式 |
| --- | --- | --- |
| 33、126–137 | Three.js 0.160.0、WebGLRenderer、ACESFilmic、初始曝光 1.15，透视相机初始垂直 FOV 35° | 模块和 addons 锁定同一版本。用现有相机复核，必要时退后或调整遮挡，避免靠超广角才能走通 |
| 7428、7559、7707–7716 | 手动刷新阴影、按区域合并静态几何 | 保持室内外分组。门、球场顶盖、电梯、车船、交互件排除在静态合并之外 |
| 9404–9420 | DPR 上限 2，内部线性分辨率分 ¼、½、全档。自动升降阈值为 52 / 38 FPS，阴影为关、1024、2048、3072 | 复用既有调节器。开启上采样时记录内部缓冲尺寸与输出尺寸，不能只看 canvas |
| 9556–9615、9808 | 可选离屏抗锯齿、上采样及多遍绘制。已有每帧一次的统计重置 | 在完整 renderFrame 之后采样。把阴影、场景和全屏处理成本一起计入 |

### 能力检测与替代方案

1. **启动时检查，按能力选择路径。** 以 WebGL2 为优先验证环境。复用已有 renderer，检查 `renderer.capabilities.isWebGL2`、`maxTextureSize`、`maxTextures`、`maxAttributes`。按需查询 `renderer.extensions.has(...)`。读限制值只在初始化或上下文恢复时做。纹理槽按单次材质绘制核算，给阴影和环境贴图留空间。
2. **不可假定设备支持指定附件格式。** WebGL2 下检查 `MAX_SAMPLES` 与目标格式，实际试建小型目标验证。浮点渲染目标检查 `EXT_color_buffer_float`。不支持时换普通 RGBA8、关闭离屏多重采样或直接渲染。着色器编译失败时切回基础材质。若无法建上下文，给静态全景和可操作的页面导航。
3. **颜色只转换一次。** 颜色贴图标为 `THREE.SRGBColorSpace`，法线、粗糙度和遮罩保持数据空间。自定义着色器及后处理核对最终输出，防止重复色调映射。用同一画面分别检查上采样开关和昼夜。
4. **透明表面控制重叠。** 优先不透明底色与边缘高光。玻璃仅保留可见外壳，先画不透明物，再处理透明层。单独验证近远方向排序，必要时拆分或固定局部顺序。避免多层 transmission、实时折射、每扇窗单独反射和全场实时镜像。
5. **动画和交互分离。** 公共时钟驱动水波、旗帜、火焰、鱼群。重复物按区域用 InstancedMesh，移动实例更新包围范围。离屏停装饰动画，交通和电梯保留逻辑时间。碰撞使用简化盒、圆柱和路径。动态平台同步角色、相机与交互锚点。
6. **资源所有权明确。** 按岛和室内分组，按距离预热、进出阈值错开。离开区域延迟回收独占 geometry、material、texture、render target，使用 `dispose()`。共享资源引用归零再释放。页面隐藏时暂停非必要绘制，恢复时重置时间差。测试 context lost/restored，恢复自定义缓冲与交互状态。

**版本提醒**　在线文档可能描述更新版本。以锁定版本的源码、类型定义和运行测试为准。不要为单一美术效果直接升级渲染器或引入第二套渲染循环。

### 新增区域的实现建议

- **道路与轨道**　从同一条路径采样位置、切线和横向偏移，生成路缘、两根钢轨与拱架。弯道用同一里程定位车辆，检查内轮、外侧车身与隔离带的距离。
- **车窗与隧道**　先试单层玻璃和静态高光。车内视角减少车窗与隧道玻璃的叠加，低档可省去车窗反射。按隧道分段合批拱架、灯具与水草，远段简化鱼群。用车窗视角验证弯道外侧没有突然消失的物体。
- **瀑布与峡谷**　湖面、跌水带和谷底河面分别设高度，水流方向保持一致。近处用滚动纹理和少量雾片，远处保留水帘轮廓。山林按地块实例化，远山用简化网格。优先保留两尊雕像的手势、轮廓和落水线。
- **雕像内部**　建议可见台阶配连续坡面碰撞，分段检查转角净高。靠近入口前准备内部资源，登顶前恢复外景。洞灯与壁灯优先使用烘焙色和自发光材质。所有新增区域沿用第 5 节整帧预算。

## 5　性能预算与验收

以下是**首轮试验目标**，不是 WebGL 硬上限，也不是已测成绩。先在现有场景建立相同路径的基线，确定设备后再定发布门槛。

| 指标 | 手机起点 | 桌面起点 |
| --- | ---: | ---: |
| 稳态目标 / 帧间隔 P95 | 30 FPS / ≤ 36 ms | 60 FPS / ≤ 20 ms |
| 完整帧 draw calls 警戒线 | 180 | 350 |
| 完整帧提交三角形警戒线 | 25 万 | 70 万 |
| 单张常用贴图长边 | 512–1024 px | 1024–2048 px |
| 新增逐帧动态投影灯 | 0 | 0 |

- 先测固定画质，再测 Auto。现有 38 FPS 降档阈值高于手机 30 FPS 目标，若设备锁 30，单独验证是否长期停在最低档。不要让另一个控制器争用分辨率。
- 静态建筑按岛、可见区和材质合批。远景剔除室内、透明鱼缸、观众和细栏杆，保留轮廓代理和入口。靠近再恢复，预留边界避免弹跳。对动画物体和透明物分别测量。
- 一张 2048² RGBA8 无压缩纹理约 16 MiB，含完整 mip 链约 21.3 MiB。网络文件大小不能代表显存。按尺寸、格式、层数、样本数估算贴图与渲染目标，含深度与中间缓冲。可选 KTX2，先验证转码、加载时间和设备格式支持。
- **诊断顺序**　分辨率减半后明显加快，先查透明覆盖、后处理和像素着色。变化小则查 CPU、提交次数、实例更新和阴影重绘。保留可辨认的门、梯、车站及必要交互，先减反射、粒子、观众密度和远处装饰。

### 复测清单

至少覆盖一台 iPhone Safari、一台 Android Chrome 和一台集显桌面浏览器。记录型号、系统、浏览器、视口、DPR、实际内部尺寸、画质和构建号。每条路径预热 10 秒，连续移动采样 60 秒，重复三次，冷启动与首次进门卡顿另记。

| 路径 | 重点检查 |
| --- | --- |
| 四岛全景 → 四通桥 → 快速旋转 | 远景切换、桥接缝、首次可走时间、材质编译尖峰 |
| 四通桥四端互通 | 四岛两两组合共 6 条路线，逐条往返。检查支路接缝、入口横栏与隐形碰撞、拱脚占道、坡面跳高和相机穿模 |
| 四通桥正俯视 → 斜视 → 桥面步行 | 俯视核对 ∞ 轮廓，斜视核对单拱与拉索换边，近看确认钢索与桥面连接且不穿过行人 |
| City Hall 冰场 → 大厅 → 电梯 → 屋顶 | 玻璃排序、阴影更新、相机是否穿顶 |
| York 三楼环廊 → 楼梯间 → 教室 | 门洞视线、室内剔除、楼梯与角色接触 |
| CN Tower 电梯 → 两段爬梯 → SkyPod | 透明叠层、高空远景成本、上下梯落点 |
| 球场开顶 → 水族馆 → 步行隧道出口 | 观众批次、鱼群更新、透明填充率、室内外曝光 |
| 水族馆入口 → 斜上方屋顶 → 岛屿远景 | 检查前檐与鲨鱼是否穿插、窗框是否闪烁、远近切换时三排天窗是否仍可辨认 |
| 街车绕行一圈 → 四站上下车 | 门与站台对位、拱桥净空、车窗视野 |
| GO 下层车窗 → 湖底弯道 → 山洞站 | 玻璃层次、轨道连续、明暗切换、停车位置 |
| 洞口 → 崖壁步道 → 噜妹头顶 → 原路返回 | 路径连续、转角净高、末级台阶、登顶视野和返程碰撞 |
| 高湖面 → 瀑布侧上方 → 峡谷回望 | 水位、流向、雕像朝向、雾片遮挡与远景切换 |
| 渡轮码头 → 湖心岛跑道、西北机场跑道 | 两类飞机比例、螺旋桨与涡扇区分、翼尖净空 |

记录帧间隔 P50/P95、最长停顿、`renderer.info.render.calls`、`triangles`、`memory.textures`、`memory.geometries`。后两项是对象数。连续进出五次检查是否趋于稳定。额外检查竖屏、窗口缩放、触摸操作、切后台恢复和最低档。提交同机同路径前后截图与数据，注明未测项。

## 6　后续概念图的工作方式

**每次只画一张。** 先选已确认全景和相邻空间作参考。写清镜头从哪里看向哪里，前中后景各有什么，门后通往哪里。用户确认后再归档并进入下一视角。

1. 默认 16:9 单幅，无 HUD、拼贴或说明文字。全景让岸线和地标完整入镜，内部图用玩家能到达的机位。竖屏另检查中心裁切是否保留关键入口。
2. 同一座建筑固定层数、窗格节奏、材质、主要开口和相对朝向。换角度前先推演背后景物。画面被遮挡时先移动镜头，不能凭空移动楼梯或复制地标。
3. 把高光、水波、光斑和密集人群画成可用贴片、实例或着色器复现的效果。若细节成本高，注明低档替代方案。概念图只作参考，勿直接当作可行走场景的背景。
4. 命名为 `区域-主题-序号.扩展名`，各段内用小写 snake_case。新增视角递增，确认替换则沿用原名。保留历史 `overview.webp`。更新 ZIP 后核对文件名、数量和内容。

用户说“很好”“完美”或“归档”时收录当前版本。剖视图、楼梯等纵向结构可用竖幅。后续新增图同步更新索引和总数。

### 水族馆屋顶与展厅

**造型与机位**　以屋顶细节图确定三段屋面的起伏和天窗分格，以岛屿总览确定建筑占地。天窗横跨屋面，细窗框随弧线分段。正面要能同时辨认鲨鱼、馆名和暖色入口。从北向南俯看时，球场在画面左侧，水族馆在右侧，保留两馆之间的步道和馆后锦鲤池。换到背面机位时，鲨鱼仍在入口一侧。

**Three.js 实现建议**　用分段截面生成屋面和窗框，沿相同边界拼接，保留折面明暗。近景表现窗框厚度，远景合并窗格，用蓝色渐变与高光贴图表现玻璃。低档优先保留三道波峰、三条蓝色窗带和鲨鱼轮廓。室内可用烘焙光表现天窗采光，避免逐窗增加实时灯光。

**性能方案**　远缸使用蓝色渐变、鱼影和静态珊瑚。近缸共享鱼模型，分缸实例化。水母、气泡按可见区更新。焦散用一层滚动遮罩，隧道灯用烘焙色。低档先减少气泡与玻璃层数，保留鱼群轮廓、通道形状和出口亮度。

## 工程查阅

- [Three.js r160 源码](https://github.com/mrdoob/three.js/tree/r160/src) · 对照项目锁定版本
- [WebGLRenderer 文档](https://threejs.org/docs/pages/WebGLRenderer.html) · 查询渲染统计与能力接口，留意版本差异
- [MDN WebGL 最佳实践](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) · 设备限制、批处理、内存与同步开销

## 附录　归档图索引

文件名相对于本文所在目录。

### 世界总览与四通桥（4）

- [overview.webp](toronto/overview.webp)
- [central_bridge-equinox-1.webp](toronto/central_bridge-equinox-1.webp)
- [central_bridge-equinox-2.webp](toronto/central_bridge-equinox-2.webp)
- [toronto-overview_night-1.webp](toronto/toronto-overview_night-1.webp)

### 主角（4）

- [main_character-climb_ladder-1.webp](toronto/main_character-climb_ladder-1.webp)
- [main_character-run-1.webp](toronto/main_character-run-1.webp)
- [main_character-sit-1.webp](toronto/main_character-sit-1.webp)
- [main_character-turnaround-1.webp](toronto/main_character-turnaround-1.webp)

### 市政厅（9）

- [city_hall_island-council_chamber-1.webp](toronto/city_hall_island-council_chamber-1.webp)
- [city_hall_island-east_roof-1.webp](toronto/city_hall_island-east_roof-1.webp)
- [city_hall_island-fire_garden-1.webp](toronto/city_hall_island-fire_garden-1.webp)
- [city_hall_island-hot_dog_stand-1.webp](toronto/city_hall_island-hot_dog_stand-1.webp)
- [city_hall_island-lobby-1.webp](toronto/city_hall_island-lobby-1.webp)
- [city_hall_island-lobby-2.webp](toronto/city_hall_island-lobby-2.webp)
- [city_hall_island-overview-1.webp](toronto/city_hall_island-overview-1.webp)
- [city_hall_island-overview-2.webp](toronto/city_hall_island-overview-2.webp)
- [city_hall_island-second_floor_terrace-1.webp](toronto/city_hall_island-second_floor_terrace-1.webp)

### 约克大学（8）

- [york_university_island-classroom-1.webp](toronto/york_university_island-classroom-1.webp)
- [york_university_island-left_stairwell-1.webp](toronto/york_university_island-left_stairwell-1.webp)
- [york_university_island-lobby-1.webp](toronto/york_university_island-lobby-1.webp)
- [york_university_island-overview-1.webp](toronto/york_university_island-overview-1.webp)
- [york_university_island-parking_lot-1.webp](toronto/york_university_island-parking_lot-1.webp)
- [york_university_island-rear_garden-1.webp](toronto/york_university_island-rear_garden-1.webp)
- [york_university_island-rooftop-1.webp](toronto/york_university_island-rooftop-1.webp)
- [york_university_island-third_floor_gallery-1.webp](toronto/york_university_island-third_floor_gallery-1.webp)

### CN Tower（6）

- [cn_tower_island-center_pod-1.webp](toronto/cn_tower_island-center_pod-1.webp)
- [cn_tower_island-center_pod_patio-1.webp](toronto/cn_tower_island-center_pod_patio-1.webp)
- [cn_tower_island-elevator-1.webp](toronto/cn_tower_island-elevator-1.webp)
- [cn_tower_island-lobby-1.webp](toronto/cn_tower_island-lobby-1.webp)
- [cn_tower_island-overview-1.webp](toronto/cn_tower_island-overview-1.webp)
- [cn_tower_island-sky_pod-1.webp](toronto/cn_tower_island-sky_pod-1.webp)

### 球场与水族馆（7）

- [rogers_centre_island-aquarium_front-1.webp](toronto/rogers_centre_island-aquarium_front-1.webp)
- [rogers_centre_island-aquarium_lobby-1.webp](toronto/rogers_centre_island-aquarium_lobby-1.webp)
- [rogers_centre_island-aquarium_rooftop-1.webp](toronto/rogers_centre_island-aquarium_rooftop-1.webp)
- [rogers_centre_island-aquarium_tunnel-1.webp](toronto/rogers_centre_island-aquarium_tunnel-1.webp)
- [rogers_centre_island-overview-1.webp](toronto/rogers_centre_island-overview-1.webp)
- [rogers_centre_island-overview-2.webp](toronto/rogers_centre_island-overview-2.webp)
- [rogers_centre_island-stadium_interior-1.webp](toronto/rogers_centre_island-stadium_interior-1.webp)

### 徒步岛（2）

- [hiking_island-cabin_interior-1.webp](toronto/hiking_island-cabin_interior-1.webp)
- [hiking_island-overview-1.webp](toronto/hiking_island-overview-1.webp)

### 湖心岛（2）

- [centre_island-airplane-1.webp](toronto/centre_island-airplane-1.webp)
- [centre_island-overview-1.webp](toronto/centre_island-overview-1.webp)

### 西北机场（3）

- [northwest_airport-airliner-1.webp](toronto/northwest_airport-airliner-1.webp)
- [northwest_airport-departure_lounge-1.webp](toronto/northwest_airport-departure_lounge-1.webp)
- [northwest_airport-overview-1.webp](toronto/northwest_airport-overview-1.webp)

### TTC 环线（3）

- [ttc_loop-city_hall_station-1.webp](toronto/ttc_loop-city_hall_station-1.webp)
- [ttc_loop-streetcar_exterior-1.webp](toronto/ttc_loop-streetcar_exterior-1.webp)
- [ttc_loop-streetcar_interior-1.webp](toronto/ttc_loop-streetcar_interior-1.webp)

### 西部车站与湖底隧道（5）

- [west_tunnel-go_interior-1.webp](toronto/west_tunnel-go_interior-1.webp)
- [west_tunnel-go_station-1.webp](toronto/west_tunnel-go_station-1.webp)
- [west_tunnel-underwater_tunnel-1.webp](toronto/west_tunnel-underwater_tunnel-1.webp)
- [west_tunnel-underwater_tunnel-2.webp](toronto/west_tunnel-underwater_tunnel-2.webp)
- [west_tunnel-underwater_tunnel-3.webp](toronto/west_tunnel-underwater_tunnel-3.webp)

### Niagara（14）

- [niagara_falls-cave_lookout-1.webp](toronto/niagara_falls-cave_lookout-1.webp)
- [niagara_falls-cave_lookout-2.webp](toronto/niagara_falls-cave_lookout-2.webp)
- [niagara_falls-cave_lookout-3.webp](toronto/niagara_falls-cave_lookout-3.webp)
- [niagara_falls-cave_station-1.webp](toronto/niagara_falls-cave_station-1.webp)
- [niagara_falls-falls_overview-1.webp](toronto/niagara_falls-falls_overview-1.webp)
- [niagara_falls-falls_overview-2.webp](toronto/niagara_falls-falls_overview-2.webp)
- [niagara_falls-falls_overview-3.webp](toronto/niagara_falls-falls_overview-3.webp)
- [niagara_falls-lulu_front-1.webp](toronto/niagara_falls-lulu_front-1.webp)
- [niagara_falls-lumi_cutaway-1.webp](toronto/niagara_falls-lumi_cutaway-1.webp)
- [niagara_falls-lumi_front-1.webp](toronto/niagara_falls-lumi_front-1.webp)
- [niagara_falls-lumi_stair_exit-1.webp](toronto/niagara_falls-lumi_stair_exit-1.webp)
- [niagara_falls-region_overview-1.webp](toronto/niagara_falls-region_overview-1.webp)
- [niagara_falls-region_overview-2.webp](toronto/niagara_falls-region_overview-2.webp)
- [niagara_falls-tunnel_transition-1.webp](toronto/niagara_falls-tunnel_transition-1.webp)
