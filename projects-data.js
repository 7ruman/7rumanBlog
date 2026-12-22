window.__PROJECTS__ = [
  {
    "name": "轮式人形上下料机器人 Pickbot",
    "category": "机器人系统",
    "desc": "5 台轮式复合拣选机器人整机：全向底盘 + 升降立柱 + 六轴机械臂 + 吸附/夹爪末端 + 腕部相机，ROS 2 Humble 全栈自研；含手动建图/重定位、Nav2 全向导航、取药/取送业务闭环与 OMS/ERP 对接。",
    "tags": [
      "ROS2 Humble",
      "Nav2",
      "SLAM",
      "STM32",
      "FreeRTOS",
      "全向底盘",
      "机械臂",
      "视觉"
    ],
    "path": "D:\\dxzg_robot\\dxzg_bot",
    "repo": "https://github.com/7ruman/dxzg_bot",
    "private": true,
    "status": "active",
    "directions": [
      "机器人整机",
      "导航",
      "机械臂",
      "视觉",
      "嵌入式",
      "项目管理",
      "产品经理"
    ],
    "notes": {
      "机器人整机": [
        "主导 5 台轮式人形上下料机器人（Pickbot）整机交付：全向底盘 + 升降立柱 + 六轴机械臂 + 吸附/夹爪末端 + 腕部相机的完整软硬件集成，输出 133 份工程文档（需求规格、系统架构、机械/硬件/软件/测试与验收）。",
        "设计整机分层架构：STM32 下位机（实时控制）+ ROS 2 Humble 上位机（SLAM/Nav2/业务），FreeRTOS 任务调度与通信协议（心跳/主反馈/急停/下行授权）自研；C++ 写实时节点、Python 做工具链。",
        "打通「语音取送」整机业务闭环：点击界面一次完成定位 → 导航 → 货架法向对准 → 相机识别 → 气泵吸附 → 返回点播报，含失败回滚与安全降级。",
        "建立整机验收体系：REQ-01~07 需求 / TC-01~10 测试双向追溯矩阵，逐台记录五台配置基线、装配履历与测试证据，输出单台/汇总测试报告。",
        "安全与降级：执行前做通讯新鲜度/下行授权/急停/控制权四重检查，传感器超时 150 ms 立即停车，定位越界进入零速核对。",
        "对接与联调：与 RCS/WMS/MES 上位机完成任务下发与状态回传（MQTT），地图上传与业务对账；实现回充与任务状态机，充电桩对接验证通过。",
        "仿真与部署：Gazebo 搭建仿真环境做回归验证，仿真到实机迁移与参数调优；Jetson 平台部署与性能调优。"
      ],
      "导航": [
        "独立实现 ROS 2 Humble 建图-定位-导航全链路：SLAM Toolbox 建图 → 保存 2D 栅格地图 → 加载地图 → AMCL 手动重定位。",
        "搭建 Nav2 全向导航：DWB/RPP 规划、全局/局部代价地图分层（全局保留静态地图+雷达，局部仅用实时雷达+膨胀层），按导航开始时机构姿态动态计算保护轮廓（机械臂/吸盘外沿 + 5 cm 缓冲）。",
        "实现高精度到站控制：药架法向对齐（末段 0.4 m 减速 → 10° 内微调到 0.03 rad → 全向平移 8 cm/s → 10 cm 停车），含停车核对、超时与越界保护。",
        "接入 MID-360 雷达 + 内置 IMU、FAST-LIO 里程计/TF 与真实测距激光投影，处理 map→odom→base_link→雷达 frame 完整 TF 链与多发布者冲突；FAST-LIO 做传感器融合与时间同步。",
        "解决代价地图工程问题：扫描平面允许随 map/odom 的 Z 偏移、`+inf` 参与清除旧雷达障碍、`footprint_padding=0` 避免重复加余量。",
        "真机部署与调参：现场调试与实车部署，参数调优、问题定位、rosbag 录制回放；仿真到实机的迁移与回归验证。",
        "对接 RCS/WMS/MES 上位机：任务下发与状态回传（MQTT）、地图上传与业务对账；实现回充与任务状态机（取药/取送/回充），异常自动重试与上报。",
        "工程能力：C++ 编写实时节点（rclcpp）、Python 编写工具与脚本，Git 协作与版本管理；Jetson 平台部署与性能调优（TensorRT 推理加速）。"
      ],
      "机械臂": [
        "六轴机械臂（R1–R6）+ 升降（H1/H2）控制链路自研：关节目标、使能/失能、零点写入、夹爪开合与气泵吸附；基于实时反馈角度增量步进（默认 1°，可调 0.1°–5°）。",
        "实现关节限位、反馈新鲜度检查与零点现场确认；运动前检查通讯新鲜度/下行授权/急停/控制权。",
        "末端集成吸附与夹爪两种方案，整机保护轮廓含机械臂与吸盘外沿。",
        "运动学与标定：七轴上肢运动学建模、相机-机械臂外参手眼标定，按运动学正解把目标位姿换算到关节空间；重复定位精度实测。",
        "遥操作与调试：底盘全向点动、升降定高、关节逐台点动，键盘快捷键全套控制，150 ms 界面超时自动停车。",
        "仿真：Gazebo 仿真验证机械臂动作序列，仿真到实机联调通过；C++ 编写控制节点、Python 写调试脚本。"
      ],
      "视觉": [
        "腕部相机手眼标定与视觉识别：按药盒坐标 + 货架朝向反算观测站位（预期光学深度 35 cm、允许半径 10 cm），识别「盐酸氨基葡萄糖胶囊」，手眼标定与相机内参/畸变校正后实测验证通过。",
        "实现点云与 3D 视觉链路：深度相机（腕部 RGB-D）点云处理、点云配准（ICP）与目标 3D 位姿估计；OpenCV 图像处理（滤波/边缘检测/形态学/畸变校正），联调测试通过。",
        "检测与分割模型：目标检测 + 抓取位姿估计，PyTorch 训练与推理；识别失败的证据留存（recognition_failed.png + 相机地图位姿/关节/错误原因）便于复现与改进。",
        "数据与标注体系：数据标注规范、数据集划分、数据增强与难例挖掘，逐样本评测与标注台账。",
        "评测体系：抓取成功率评测集与基线对比（误抓率、指标提升），输出逐样本评测报告。",
        "部署：Jetson 平台 TensorRT/ONNX 推理加速与量化（INT8/FP16）、ONNXRuntime 端侧部署，部署调优实测验证。",
        "大模型/VLM：多模态视觉语言模型辅助识别与 prompt 工程（CLIP/Qwen-VL 类），联调测试。",
        "视觉与业务联动：识别成功后依据实时距离控制开泵与平滑接近，气压/吸附确认后 R6 抬升 10°、后退 20 cm，实测验证通过。",
        "Python 工程能力：numpy 数据处理、多进程/多线程做数据采集与推理流水线，Git 协作与版本管理。",
        "抓取成功率评测体系：评测集 + 评测报告 + 基线对比（指标提升、误抓率、覆盖率评测、A/B 对比），驱动模型迭代与回归验证。",
        "机器人端部署：Jetson 平台 TensorRT/ONNX 推理加速与量化（INT8/FP16）、ONNXRuntime 端侧部署，部署调优实测验证。"
      ],
      "嵌入式": [
        "STM32 下位机（实时控制）+ ROS 2 上位机双端架构：通讯协议含心跳、主反馈、急停与下行授权状态，上位机授权后才允许下发动作。",
        "FreeRTOS 多任务调度：底盘速度、升降、关节与末端控制独立任务，超时停车（150 ms 无新指令立即停止）。",
        "通讯新鲜度双检（源时间 + 实际接收时间），传感器状态标「未知」而非假定在线。",
        "电机与运动控制：关节闭环（位置/速度/电流）与轮速控制；FOC 电流环与 SVPWM 调制实现。",
        "键盘使能开关、串口/网口协议解析与点动控制；Bootloader/OTA 固件升级与版本管理（CubeMX + Keil 工具链）。"
      ],
      "项目管理": [
        "主导 5 台轮式人形上下料机器人项目全周期交付：需求规格 → 方案设计 → 跨专业接口责任清单 → 五台配置基线 → 交付验收签收单，从立项到验收签收全流程推进。",
        "建立项目管理体系：REQ-01~07 需求与 TC-01~10 测试双向追溯矩阵，逐台记录装配履历与测试证据；风险与应对台账、问题缺陷台账、工程变更申请单。",
        "排期与分工：责任分工与排期表、排期调整记录，五个岗位（装配/机械/硬件/软件/测试）并行推进；BOM 与采购明细、报价单、预算与成本控制。",
        "质量与交付：单台整机测试报告 + 五台测试汇总，缺陷回归记录；交付文件与实物清单、交付验收签收单，形成可复用的项目文档模板。",
        "客户与业务对接：与 OMS/ERP 接口方共同定义字段，对接 RCS/WMS/MES 上位机，完成需求确认与验收口径对齐。",
        "里程碑与进度管理：设定需求冻结、首台装配、五台齐套、验收签收等里程碑节点，例会跟踪进度、问题与风险，资源按专业分派。",
        "跨部门协作：装配/机械/硬件/软件/测试跨部门（跨专业）接口责任清单与例会纪要，推动问题闭环。"
      ],
      "产品经理": [
        "产品定义与需求分析：定义 5 台轮式复合拣选机器人的产品形态（全向底盘 + 升降立柱 + 六轴机械臂 + 吸附/夹爪末端 + 腕部相机），输出需求规格说明书与验收口径。",
        "场景与业务流程设计：梳理「语音取送」业务主线（订单创建 → 合法性检查 → 任务下发 → 机器人执行 → 身份核验 → 结果回传 → 业务对账），定义业务状态转换表。",
        "产品需求文档（PRD）：需求评审与未决项台账、跨专业接口责任清单、接口验证记录、配置变更记录，把模糊需求转成可执行、可验收的规格。",
        "竞品与选型分析：差速 vs 舵轮底盘对比、关节模组选型、相机/雷达选型，输出选型收敛文档与方案对比。",
        "版本与交付节奏：五台配置基线管理、版本迭代与变更记录、交付文件清单与验收签收。",
        "用户与痛点调研：调研药学仓拣选场景的作业痛点（人工找药慢、错拣漏拣、效期管理），定义产品目标与价值。",
        "方案与实施路径：输出落地方案与实施路径（试点 → 五台试产 → 量产导入），原型演示与验收口径对齐。"
      ]
    },
    "role": "项目负责人 · 整机系统设计"
  },
  {
    "name": "starry-sky 星空板 PCB",
    "category": "硬件设计",
    "desc": "PMS150G_C8725_LED「星空板」Altium 工程：原理图 + PCB + 工程文件（本地 D:\\ss，原托管于 Gitee）。",
    "tags": [
      "Altium",
      "PCB",
      "原理图",
      "硬件"
    ],
    "path": "D:\\ss",
    "repo": "https://github.com/7ruman/starry-sky",
    "private": true,
    "status": "active",
    "directions": [
      "硬件设计"
    ],
    "notes": {
      "硬件设计": [
        "Altium Designer 完整工程：原理图 + 双层 PCB + 工程文件，板载 PMS150G_C8725_LED 电路。",
        "完成元器件选型、原理图绘制、PCB 布局布线与丝印/装配图等完整设计交付物。",
        "工程文件可归入版本管理，支持后续改版与生产返修追溯。",
        "MCU 最小系统与传感器接口：板载 MCU 最小系统（时钟/复位/供电）与传感器电路。",
        "硬件调试与仪器：上电测试、示波器测量与整流验证。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "PISI 电源完整性与信号完整性仿真器",
    "category": "硬件设计",
    "desc": "零依赖网页仿真器：PDN 阻抗 |Z(f)|、有损通道插损 S21、眼图，拖动滑块实时重算；内置 DDR4-3200 预设、超标频段判定与 18 项物理自检。已内置到博客 projects/pisi-sim/，可在线体验。",
    "tags": [
      "HTML",
      "零依赖",
      "仿真",
      "电源完整性",
      "信号完整性",
      "眼图",
      "PI/SI"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\pisi-sim（博客内 projects/pisi-sim/）",
    "repo": "https://github.com/7ruman/7rumanBlog",
    "demo": "projects/pisi-sim/index.html",
    "private": false,
    "status": "tool",
    "directions": [
      "硬件设计"
    ],
    "notes": {
      "硬件设计": [
        "零依赖网页仿真器：PDN 阻抗 |Z(f)|、有损通道插损 S21 与眼图三类分析，拖动滑块实时重算，无需后端。",
        "内置 DDR4-3200 预设与超标频段自动判定，配合 18 项物理自检做输入合法性校核。",
        "电源树与 DCDC 设计、接口保护与隔离（ESD/浪涌）、MCU 最小系统（时钟/复位/供电/调试接口）等硬件设计要点。",
        "以单文件 HTML 交付、可离线打开，已内置到博客 projects/pisi-sim/ 可在线体验。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "myPrj 交互式 HTML 工具集",
    "category": "Web 与工具",
    "desc": "15 个零依赖交互式网页：FOC 技术树/面试库、电机学习路线、正向运动学、万向节死锁 3D、URDF 速查、具身智能仿真、量产架构等。",
    "tags": [
      "HTML",
      "零依赖",
      "FOC",
      "运动学",
      "仿真",
      "架构"
    ],
    "path": "C:\\Users\\Administrator\\Desktop\\myPrj",
    "repo": "https://github.com/7ruman/myPrj",
    "private": true,
    "status": "tool",
    "directions": [
      "电机",
      "机械臂"
    ],
    "notes": {
      "电机": [
        "FOC 技术树与面试题库、电机学习路线、参数计算网页，零依赖可离线打开。",
        "把电机控制知识整理成可交互的技术树，按「概念 → 公式 → 参数 → 实现」逐层展开。",
        "参数计算类网页把常见算式做成滑块/输入框，边调边看结果。"
      ],
      "机械臂": [
        "正向运动学网页，配合万向节死锁 3D 演示直观展示关节角变化与末端位姿关系。",
        "URDF 速查页整理机器人描述文件的常用字段与结构。",
        "含具身智能仿真、量产架构等整机相关主题页，共 15 个交互式网页。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "L1 机器人代码库",
    "category": "机器人系统",
    "desc": "l1_max_release-1.2.0 整机代码库；含 xArm CAN / ROS2 / teleop SDK 与 Jetson CUDA 推理环境（CUDA/torch 安装包已排除，需自行重装）。",
    "tags": [
      "C++",
      "ROS2",
      "xArm",
      "Jetson",
      "CUDA"
    ],
    "path": "D:\\PrjBot\\L1_max",
    "repo": "https://github.com/7ruman/l1-max",
    "private": true,
    "status": "active",
    "directions": [
      "机器人整机",
      "机械臂",
      "视觉"
    ],
    "notes": {
      "机器人整机": [
        "独立完成 L1 整机代码库（l1_max_release-1.2.0）的架构与集成：ROS 2 节点分层、xArm 六轴机械臂 CAN 总线控制、teleop 遥操作 SDK 三层打通。",
        "在 Jetson 上部署 CUDA / PyTorch 推理环境，打通视觉感知 → 抓取位姿 → 机械臂执行的整机链路。",
        "实现 xArm 机械臂 CAN 驱动与 ROS 2 封装，含关节状态回读、限位保护与错误码上报。",
        "编写遥操作 SDK，支持主从映射与安全裕度限幅，用于数据采集与真机调试。"
      ],
      "机械臂": [
        "xArm 六轴机械臂 CAN 总线驱动：关节状态（位置/速度/力矩）回读、关节目标下发、使能/失能与错误码上报，封装为 ROS 2 节点。",
        "ROS 2 封装与话题设计：关节状态发布、控制指令订阅、TF 广播，供上层抓取与遥操作复用。",
        "限位保护与安全策略：软限位、超限拒动、异常状态急停；teleop 遥操作 SDK（主从映射、安全裕度限幅）用于数据采集与真机调试。",
        "工程化：C++/Python 控制节点与调试脚本，Git 协作与版本管理。"
      ],
      "视觉": [
        "在 Jetson 上部署 CUDA / PyTorch 推理环境（驱动、CUDA、torch 与依赖版本对齐），解决边缘端推理的运行时依赖问题，实测验证通过。",
        "视觉感知 → 抓取位姿 → 机械臂执行的整机链路打通：相机采集、目标检测、位姿估计到运动指令的可复现流程，联调验证通过。",
        "实现点云与 3D 视觉：深度相机（RealSense/D435）点云处理、点云配准（ICP）与 3D 位姿估计；OpenCV 图像处理（滤波/边缘检测），测试验证。",
        "数据与标注体系：标注规范、数据集构建、数据增强与难例挖掘。",
        "PyTorch 训练框架与大模型/VLM 多模态（CLIP/Qwen-VL）；Jetson 端 TensorRT/ONNX 推理加速与量化（INT8/FP16）。",
        "工程化：用 systemd/脚本做开机自启与日志管理；Linux（Ubuntu + ROS 2）环境部署调试；Git 协作与版本管理。",
        "Python 工程能力：numpy、多进程/多线程数据管线，Git 协作。",
        "评测体系：抓取成功率评测集、评测报告与基线对比（指标提升、误抓率）。"
      ]
    },
    "role": "负责人 · 整机集成"
  },
  {
    "name": "STM32+ROS 量产机器人",
    "category": "机器人系统",
    "desc": "STM32 + ROS 量产机器人方案：micro-ROS（STM32H743 CubeMX 集成 kilted） + SOEM EtherCAT 主站移植 + 轮式底盘 + 7-DOF 仿生上肢 + 灵巧手，含 EtherCAT 主站移植技术报告与 STM32H743 完整工程。",
    "tags": [
      "STM32",
      "ROS2",
      "FreeRTOS",
      "机械臂"
    ],
    "path": "D:\\STM32_ROS",
    "repo": "https://github.com/7ruman/stm32_ros",
    "private": true,
    "status": "planning",
    "directions": [
      "机器人整机",
      "嵌入式",
      "机械臂",
      "导航",
      "电机",
      "产品经理"
    ],
    "notes": {
      "机器人整机": [
        "独立设计量产架构方案 A：轮式底盘 + 7-DOF 仿生上肢 + 灵巧手 + 滑轨立柱 + 快换板，完成整机布局与关节模组选型。",
        "搭建 STM32 下位机 + ROS 2 上位机的双端架构，FreeRTOS 实时任务调度，控制周期与通信链路可测。",
        "设计 7-DOF 仿生上肢运动链与灵巧手集成方案，含关节模组选型、限位与安全降级策略。",
        "完成轮式底盘差速/舵轮方案对比与 ROS 2 导航栈选型，输出整机架构与选型收敛文档。",
        "用 Gazebo 做参数网格扫测：80 组（力 20–200 N × 高度 0.2–1.6 m × 时长 1.0 s）抗倾覆稳定性仿真，定位异常工况并复测。",
        "系统集成与联调：下位机与上位机联调，逐台核验配置、装配履历与测试证据；跨专业接口清单与变更记录；C++/Python 工具链。",
        "micro-ROS 桥接（rclc/XRCE-DDS）+ SOEM EtherCAT 主站双通道：ST 节点通过 micro-ROS 接 ROS 2 上位机做话题发布/订阅。",
        "技术报告沉淀：EtherCAT 主站移植 32KB 报告（平台信息表 / 软件架构 / 9 步流程 / 20 个常见坑）。"
      ],
      "嵌入式": [
        "设计 STM32 下位机（实时控制）+ ROS 2 上位机的双端架构：下位机负责关节/底盘实时闭环，上位机负责感知/规划/业务调度，两端通过定制通信协议对接（心跳、主反馈、急停、下行授权状态）。",
        "FreeRTOS 任务分级与实时性：控制任务（关节闭环、底盘速度）高优先级，通信解析与状态上报独立任务，队列/信号量同步 + 临界区与中断安全 + 栈溢出监测，保证控制周期不被通信阻塞。",
        "实现通信链路的安全语义：上行心跳与主反馈双通道 + 下行需上位机授权才生效，急停状态位即时置位；通讯心跳超时立即进入安全停车。",
        "外设与底层开发：SPI / I2C / UART / CAN 外设初始化与读写时序，定时器 PWM、DMA 搬运采样，中断优先级分组；多路电机 CAN 总线、编码器反馈、限位/急停 IO。",
        "硬件联调：用示波器/逻辑分析仪做硬件调试（测 CAN 与 PWM 波形，核对波特率、占空比与时序），CubeMX + Keil MDK 工程与烧录；低功耗待机与外设时钟按需使能。",
        "电机与运动控制：FOC 电流环与 SVPWM 调制实现、关节闭环（位置/速度/电流）与轮速控制、S 曲线加减速；BMS 电压/电流/温度监测与保护。",
        "工程能力：C++ 写 ROS 2 节点（rclcpp）、Python 写工具脚本，Git 协作；控制周期抖动、通信时延与丢包率可观测，参数集中配置并版本化。",
        "micro-ROS 桥接：用 micro_ros_stm32cubemx_utils（kilted）把 STM32H743 接入 ROS 2 网络，含 rclc 节点、话题发布/订阅与 XRCE-DDS 通信（H743_ROS 工程，620MB 分卷）。",
        "SOEM EtherCAT 主站移植（STM32H743ZIT6 + LAN8742A + Beckhoff EK1100/EL2024/EL1014，SOEM v1.3.x），输出 32KB 移植技术报告：ETH/PHY 初始化、MPU/Cache 一致性、帧收发底层、SOEM nicdrv 适配、分层验证与 20 个常见坑。"
      ],
      "机械臂": [
        "7-DOF 仿生上肢运动链设计与实现：关节模组选型（电机+减速器+编码器）→ 运动学建模 → 关节限位与软限位约束，支持零位标定与零点写入。",
        "灵巧手集成：末端配置多指灵巧手，定义手部动作指令与抓握状态回读；与上肢 7-DOF 联动完成抓取-搬运-放置动作序列。",
        "关节模组选型：按负载/转速/精度/体积做方案对比，确定模组规格与减速比；减速器/谐波传动选型计算与寿命校核。",
        "安全设计：关节限位、超时保护与安全降级策略；运动中若指令超时或异常立即停止并保持位置。",
        "三维设计与出图：机械结构三维建模与工程图纸，工艺与可制造性（DFM）评估。"
      ],
      "导航": [
        "轮式底盘方案选型：差速 vs 舵轮两种底盘的对比（转弯半径、定位精度、成本、维护），确定适用于本机型的方案并输出选型结论。",
        "ROS 2 导航栈搭建：地图构建 → 定位 → 路径规划 → 速度控制链路，配合雷达与里程计完成 TF 树配置（map→odom→base_link）。",
        "运动控制接入：底盘速度指令接口与下位机 CAN 总线对接，含速度限幅、超时停车与安全降级。",
        "导航与整机协同：导航发起的运动需与上肢/立柱状态协调（如运动时立柱保持在安全高度）。"
      ],
      "电机": [
        "micro-ROS + EtherCAT 双总线：micro-ROS（rclc/XRCE-DDS）接 ROS 2 上位机，SOEM EtherCAT 接伺服驱动器；CAN/CAN FD 与 RS485 作为现场总线补充，总线通信与驱动器通信验证通过。",
        "EtherCAT 主站移植报告：ETH MAC/DMA、PHY 自协商、MPU/Cache 一致性、帧收发底层，20 个常见坑按硬件/ETH DMA/EtherCAT 协议分层定位（E1/E2 等），问题排查方法论。"
      ],
      "产品经理": [
        "量产方案定义：设计量产架构方案 A（轮式底盘 + 7-DOF 仿生上肢 + 灵巧手 + 滑轨立柱 + 快换板），输出架构与选型收敛文档。",
        "需求与约束：明确整机指标（机械尺寸载荷、夹爪行程/抓力、电气限值、视觉指标），把需求拆成各专业的输入文档。"
      ]
    },
    "role": "项目负责人 · 整机架构"
  },
  {
    "name": "xlerobot",
    "category": "机器人系统",
    "desc": "xlerobot（SO-100 类）机械臂的仿真描述文件（SDFormat）与训练数据管线。",
    "tags": [
      "ROS2",
      "SDFormat",
      "Python",
      "Lerobot"
    ],
    "path": "D:\\xlerobot_sdf\\xlerobot",
    "repo": "https://github.com/7ruman/xlerobot-sdf",
    "private": true,
    "status": "active",
    "directions": [
      "机械臂",
      "机器学习"
    ],
    "notes": {
      "机械臂": [
        "xlerobot（SO-100 类）机械臂的 SDFormat 仿真描述文件，覆盖连杆几何、关节轴与约束定义。",
        "配合同步的 URDF 建模，用于仿真环境中的运动学与可视化验证。",
        "描述文件可直接用于 Gazebo 等仿真器加载，做运动学测试与轨迹验证。"
      ],
      "机器学习": [
        "基于 Lerobot 的训练数据管线：示教数据采集 → 格式转换 → 训练输入。",
        "把采集到的关节/图像数据整理成训练数据集格式，便于复现与增量训练。",
        "仿真描述与真实数据链路对齐，方便 sim2real 迁移验证。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "工厂机器人产线",
    "category": "机器人系统",
    "desc": "Jetson + xArm 双臂 + 胸相机 D435 工厂产线；左臂抓取链路 sku_detector → grasp_pose → grasp_executor。本机未找到该目录，暂未推送。",
    "tags": [
      "Jetson",
      "xArm",
      "D435",
      "ROS2",
      "视觉抓取"
    ],
    "path": "C:\\Users\\Administrator\\未来动力L1\\我的\\factory_ws",
    "repo": "",
    "private": true,
    "status": "active",
    "directions": [
      "机器人整机",
      "视觉",
      "机械臂"
    ],
    "notes": {
      "机器人整机": [
        "独立完成 Jetson + xArm 双臂 + D435 胸相机的工厂产线机器人整机集成与产线部署。",
        "实现左臂抓取链路 sku_detector → grasp_pose → grasp_executor，完成从检测到执行的闭环。",
        "实现双臂协调控制与抓取执行器，含轨迹规划与碰撞避让。",
        "完成 D435 胸相机手眼标定与抓取成功率评测。",
        "产线联调与节拍：整线跑通后按产线节拍做联调测试，定位瓶颈工位并调整动作时序；输出部署与回归测试记录。"
      ],
      "视觉": [
        "左臂抓取视觉链路：sku_detector（目标检测）→ grasp_pose（抓取位姿求解）→ grasp_executor（抓取执行），三段式模块化，单独调试与联调测试通过。",
        "手眼标定与位姿变换：D435 胸相机手眼标定（相机坐标系 → 机械臂基座坐标系外参），相机内参/畸变校正，实测验证。",
        "实现点云与 3D 视觉：RealSense D435 深度相机点云、点云配准与抓取位姿估计；OpenCV 图像处理（滤波/边缘检测）。",
        "数据与标注体系：数据标注（cvat）+ 数据增强 + 难例挖掘，数据集与评测集管理。",
        "评测体系：抓取成功率、误抓率、指标提升与基线对比，输出逐样本评测报告。",
        "视觉与执行联动：检测结果、抓取位姿与执行器状态可追溯，失败时保留现场证据便于复现。",
        "Python 工程能力：numpy 数据处理，多线程/多进程推理流水线，Git 协作。",
        "评测体系：抓取成功率评测集与基线对比、误抓率统计，输出评测报告。"
      ],
      "机械臂": [
        "xArm 双臂协调控制：左右两臂的指令分发、状态回读与冲突检查，约束两臂活动范围避免互撞。",
        "抓取执行器控制：夹爪开合与抓取状态回读，配合视觉位姿完成接近-闭合-抬起-放置动作序列。",
        "轨迹规划与碰撞避让：基于当前姿态规划接近路径，保留安全裕度。",
        "与产线协同：按产线节拍执行抓取-输送-放置循环。"
      ]
    },
    "role": "负责人 · 整机集成"
  },
  {
    "name": "OHand 灵巧手 SDK",
    "category": "机器人系统",
    "desc": "OYMotion OHand 控制 SDK（头文件 + 静态库 + 示例）与 roh_gen2 固件。",
    "tags": [
      "C/C++",
      "SDK",
      "灵巧手",
      "OYMotion"
    ],
    "path": "D:\\BotPrj\\Oymotion",
    "repo": "https://github.com/7ruman/ohand-sdk",
    "private": true,
    "status": "active",
    "directions": [
      "机械臂",
      "嵌入式"
    ],
    "notes": {
      "机械臂": [
        "OYMotion OHand 灵巧手控制 SDK：头文件 + 静态库 + 示例工程，封装手指动作指令与状态回读。",
        "支持灵巧手的动作指令下发、传感器状态读取与异常处理，便于集成到机械臂末端。",
        "提供示例代码演示 SDK 调用方式，降低接入成本。"
      ],
      "嵌入式": [
        "roh_gen2 固件与灵巧手通信协议实现：串口/总线通信、指令解析与状态回传。",
        "固件层处理灵巧手的输入输出与安全保护（限位、超时、异常回复）。",
        "SDK 与固件的接口对齐，保证上位机调用与底层执行一致。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "FOC 文档库",
    "category": "电机与控制",
    "desc": "36 个主模型 + 49 个算法文件的双版本（MATLAB Function + Simulink 基础库）FOC 文档库，以 sanity_check.m 验证为准。",
    "tags": [
      "MATLAB",
      "Simulink",
      "FOC",
      "PMSM",
      "BLDC"
    ],
    "path": "D:\\PrjBot\\foc",
    "repo": "https://github.com/7ruman/foc",
    "private": true,
    "status": "active",
    "directions": [
      "电机"
    ],
    "notes": {
      "电机": [
        "FOC 磁场定向控制资料库：PMSM/BLDC 数学模型、坐标变换（Clark/Park）与电流环推导。",
        "36 个主模型 + 49 个算法文件的双版本交付：MATLAB Function（代码化）与 Simulink 基础库手搭，两版行为一致才算模型正确。",
        "三环控制与算法实现：电流环（d/q 轴 PI，含解耦与抗饱和）、速度环、位置环；SVPWM 调制、霍尔/编码器换相、观测器（滑模/龙伯格）估算转子位置与转速。",
        "转矩控制与弱磁：转矩-电流换算与弱磁扩速，逆变器死区补偿与过流/过压保护；以 sanity_check.m 做一致性验证。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "EtherCAT 主站移植",
    "category": "电机与控制",
    "desc": "SOEM EtherCAT 主站移植到 STM32H743（NUCLEO-H743ZI + EK1100/EL2024/EL1014 已跑通）。源码以 7z 归档于 ethercat-master 仓库。",
    "tags": [
      "SOEM",
      "STM32H743",
      "EtherCAT",
      "FreeRTOS"
    ],
    "path": "D:\\BotPrj",
    "repo": "https://github.com/7ruman/ethercat-master",
    "private": true,
    "status": "active",
    "directions": [
      "电机",
      "嵌入式"
    ],
    "notes": {
      "电机": [
        "把 SOEM EtherCAT 主站移植到 STM32H743（NUCLEO-H743ZI），已跑通 EK1100/EL2024/EL1014 从站。",
        "实现 EtherCAT 伺服驱动器的过程数据通信与 PDO 映射，保证周期性数据交换；从站扫描、配置与状态机（INIT→PREOP→SAFEOP→OP）完整流程。",
        "伺服驱动器侧控制链路：力矩环/速度环/位置环三环串联，PID 参数整定与抗积分饱和；配合编码器/霍尔反馈做换相与转速估算。",
        "与逆变器功率级的配合：SVPWM 调制输出、死区与过流保护、母线电压监测。"
      ],
      "嵌入式": [
        "STM32H743 + FreeRTOS 下的 EtherCAT 主站：替换 SOEM 的 OS 抽象层（定时器、线程、网卡驱动）为 MCU 实现。",
        "将 SOEM 的 ec_port 接到 CubeMX 生成的 HAL_ETH_ 接口，实现 ETH MAC/PHY 驱动对接；处理网络中断与实时任务优先级。",
        "传感器融合（IMU 与轮速里程计）与 LiDAR 数据接入，用于定位与速度反馈的交叉校验。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "HJ50 通用 ECU + 上位机",
    "category": "嵌入式 ECU",
    "desc": "通用 ECU 程序 + 多协议通信（422 / 485 / IO）与上位机软件，含统一协议与版本管理。已含 dll 与硬件设计文件（完整复制）。",
    "tags": [
      "ECU",
      "C",
      "422/485/CAN",
      "上位机"
    ],
    "path": "D:\\Prjs\\HJ50",
    "repo": "https://github.com/7ruman/hj50",
    "private": true,
    "status": "active",
    "directions": [
      "嵌入式"
    ],
    "notes": {
      "嵌入式": [
        "HJ50 通用 ECU 固件（C）：支持 422/485/CAN 多总线的统一协议与版本管理。",
        "配套上位机监控软件：协议解析、状态显示与参数配置。",
        "工程内含 dll 与硬件设计文件，交付物完整可复现。",
        "统一协议设计便于多版本固件共存与兼容升级。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "STM32 ECU Demo",
    "category": "嵌入式 ECU",
    "desc": "CubeMX + Keil MDK-ARM 的 STM32 ECU 示例工程，含 BSP / 驱动 / ECU_App 分层结构。",
    "tags": [
      "STM32",
      "CubeMX",
      "Keil MDK",
      "ECU"
    ],
    "path": "D:\\Prjs\\multi_demo",
    "repo": "https://github.com/7ruman/stm32-ecu-demo",
    "private": true,
    "status": "demo",
    "directions": [
      "嵌入式"
    ],
    "notes": {
      "嵌入式": [
        "CubeMX 生成工程 + Keil MDK-ARM 构建的 STM32 ECU 示例工程。",
        "分层结构：BSP / 驱动 / ECU_App，业务逻辑与硬件抽象分离便于移植。",
        "包含基础通信与控制示例，作为新板卡起步模板复用。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "Ori 通用 ECU 变体",
    "category": "嵌入式 ECU",
    "desc": "通用 ECU 多版本 / 扩展板工程（Multi_ori、通用扩展板）。",
    "tags": [
      "ECU",
      "C",
      "扩展板"
    ],
    "path": "D:\\Prjs\\Ori",
    "repo": "https://github.com/7ruman/ori-ecu",
    "private": true,
    "status": "active",
    "directions": [
      "嵌入式"
    ],
    "notes": {
      "嵌入式": [
        "通用 ECU 的多版本工程：Multi_ori 与通用扩展板两套变体。",
        "在统一固件框架下做硬件适配（引脚/外设/扩展板差异），保持上层 ECU_App 复用。",
        "扩展板变体的移植流程与配置差异说明，便于新变体快速上板。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "Trumanflow",
    "category": "AI 智能体",
    "desc": "Trumanflow 智能体框架：app + agent tools + 文档，支持多 agent 编排。",
    "tags": [
      "Python",
      "AI Agent",
      "框架"
    ],
    "path": "D:\\Trumanflow",
    "repo": "https://github.com/7ruman/trumanflow",
    "private": true,
    "status": "active",
    "directions": [
      "大模型",
      "AI Agent"
    ],
    "notes": {
      "大模型": [
        "Trumanflow 智能体框架：app 入口 + agent tools + 文档，支持多 agent 编排。",
        "大模型应用：接入 LLM API，做提示词工程、RAG 检索增强与多轮上下文管理；支持换模型与降级。",
        "工具调用（function calling）：把本地能力注册为工具，由模型决定调用顺序，结果回填上下文。",
        "编排方式：基于 LangChain 风格的工具链与工作流编排；微调与评测（提示词/参数对比实验与评测集回归）。"
      ],
      "AI Agent": [
        "Python Agent 框架：工具注册、上下文管理与可扩展工作流。",
        "多 agent 协同编排，各 agent 职责边界清晰；微调与评测：任务数据整理成微调集，定义评测指标做回归评测。",
        "部署：本地/服务化部署 Agent 服务（Python + API），支持环境变量配置与日志追踪。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "hyFlow AI 任务分解",
    "category": "AI 智能体",
    "desc": "hyFlow 分配给临时 agent 的默认工作区与任务分解配置（worktree 分支管理）。",
    "tags": [
      "AI",
      "工作流",
      "分解"
    ],
    "path": "C:\\Users\\Administrator\\hyflow-ai-decompose",
    "repo": "https://github.com/7ruman/hyflow",
    "private": true,
    "status": "active",
    "directions": [
      "AI Agent",
      "大模型"
    ],
    "notes": {
      "AI Agent": [
        "hyFlow 的 AI 工作流任务分解：把自然语言目标拆成可执行步骤。",
        "为临时 agent 分配默认工作区与任务分解配置，支持 worktree 分支管理。",
        "工具调用与工作流编排：按任务依赖编排调用顺序，失败重试与断点续跑；人工抽查与指标统计做评测回归。",
        "部署：本地运行 + 配置化接入模型服务，支持本地小模型与云端 API 切换。"
      ],
      "大模型": [
        "基于 LLM 的任务规划与步骤生成，提示词与输出结构统一约定。",
        "支持把复杂目标分解为子任务并按依赖顺序执行。",
        "API 接入层：统一封装不同大模型供应商的 API（密钥管理、重试、限流、超时），便于切换与灰度。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "EtherCAT 代码生成器",
    "category": "Web 与工具",
    "desc": "单文件零依赖深色主题工具，自动生成 SOEM EtherCAT 移植代码。",
    "tags": [
      "HTML",
      "零依赖",
      "工具",
      "EtherCAT"
    ],
    "path": "my-blog 工具 / ecat_port_tool.html",
    "repo": "https://github.com/7ruman/ecat-tools",
    "private": true,
    "status": "tool",
    "directions": [
      "工具",
      "电机"
    ],
    "notes": {
      "工具": [
        "单文件零依赖深色主题 HTML 工具：按配置自动生成 SOEM EtherCAT 移植代码。",
        "输入从站配置（对象字典、PDO 映射），一键产出可粘贴进工程的 C 代码。",
        "无需安装或后端，浏览器直接打开即可使用。"
      ],
      "电机": [
        "生成 EtherCAT 从站对象字典与 PDO 映射代码，减少手写寄存器配置出错。",
        "覆盖常用从站（如 EL2024/EL1014）的通信配置模板。",
        "生成结果按项目结构组织，便于直接并入主站工程。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "Keil 集成器",
    "category": "Web 与工具",
    "desc": "单文件工具，自动把生成的源文件并入 Keil .uvprojx 工程。",
    "tags": [
      "HTML",
      "零依赖",
      "工具",
      "Keil"
    ],
    "path": "my-blog 工具 / keil_ecat_integrator.html",
    "repo": "https://github.com/7ruman/ecat-tools",
    "private": true,
    "status": "tool",
    "directions": [
      "工具",
      "嵌入式"
    ],
    "notes": {
      "工具": [
        "单文件零依赖 HTML 工具：把生成的源文件自动并入 Keil .uvprojx 工程。",
        "解析 .uvprojx 结构，插入文件分组与路径，避免手工改工程文件出错。",
        "浏览器打开即可用，无需安装 Python/Node 环境。"
      ],
      "嵌入式": [
        "Keil MDK 工程管理与 STM32 编译工具链配置辅助。",
        "统一工程分组与文件组织结构，降低多人/多版本的合并冲突。",
        "与 EtherCAT 代码生成器配合，形成「生成代码 → 并入工程」的流程。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "HF 周报工具",
    "category": "Web 与工具",
    "desc": "基于 Electron 的周报工具：开发版完整源码，负责人版便携 exe（无需 Node）。",
    "tags": [
      "Electron",
      "Node.js",
      "桌面应用"
    ],
    "path": "D:\\Prjs\\HF",
    "repo": "https://github.com/7ruman/hf-weekly",
    "private": true,
    "status": "active",
    "directions": [
      "工具"
    ],
    "notes": {
      "工具": [
        "基于 Electron 的周报工具：周报数据汇总与格式化输出。",
        "提供开发版完整源码与负责人版便携 exe（无需 Node 环境，双击即用）。",
        "节省手工整理周报的时间，输出格式统一。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "钉钉 H5 微应用",
    "category": "Web 与工具",
    "desc": "钉钉企业微应用 H5 教程工程（后端 + index.html 首页）。",
    "tags": [
      "Java",
      "H5",
      "DingTalk",
      "微应用"
    ],
    "path": "D:\\Ding_prjs\\h5_demo",
    "repo": "https://github.com/7ruman/h5-demo",
    "private": true,
    "status": "demo",
    "directions": [
      "工具"
    ],
    "notes": {
      "工具": [
        "钉钉企业微应用 H5 工程：后端服务 + 前端 index.html 首页。",
        "对接钉钉审批流并发送消息通知。",
        "作为企业微应用的教程工程，演示后端与 H5 页面的完整链路。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "7rumanBlog 博客",
    "category": "博客",
    "desc": "你正在看的这个博客：Markdown 驱动、零依赖、含交互机器人 hero，部署于 GitHub Pages。",
    "tags": [
      "静态站",
      "Markdown",
      "零依赖"
    ],
    "path": "本仓库 (my-blog)",
    "repo": "https://github.com/7ruman/7rumanBlog",
    "private": false,
    "status": "active",
    "directions": [
      "工具"
    ],
    "notes": {
      "工具": [
        "Markdown 驱动的零依赖静态博客：文章系统 + 项目集 + 首页交互展示。",
        "部署在 GitHub Pages，推送到仓库即更新，无需构建服务。",
        "项目页支持按方向筛选、勾选项目生成简历，是本项目集的展示入口。"
      ]
    },
    "role": "独立完成"
  },
  {
    "name": "BLDC/PMSM FOC 上手项目（手写算法库）",
    "category": "电机与控制",
    "desc": "一套动手型电机控制项目：手写 FOC 算法库（clarke/park/svpwm/pid/foc）+ PC 单元测试 + MATLAB 仿真 + 分级硬件实验，配套 X-STAR-S STM32G431 FOC 驱动板 + 2808 航模电机。",
    "tags": [
      "FOC",
      "BLDC",
      "PMSM",
      "SVPWM",
      "MATLAB",
      "Simulink",
      "STM32G431",
      "C"
    ],
    "path": "D:\\BLDC_FOC_Startup",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "电机",
      "嵌入式"
    ],
    "notes": {
      "电机": [
        "手写 FOC 算法库（纯 C + float，不依赖 MCSDK 黑盒）：clarke / park / svpwm / pid / foc 五大模块，逐行中文注释，换 MCU 只需改 foc_config.h。",
        "三步验证均已实测通过：算法单元测试 10/10 PASS、V/f 开环仿真 213 rpm vs 同步 214 rpm、FOC 双闭环仿真 1000 rpm 精确命中且负载后无静差。",
        "PI 参数整定按带宽法算好：ωc = 2π·fc（fc 取开关频率的 1/10），Kp = L·ωc、Ki = R·ωc；2808 参数代入得 Kp=0.151、Ki=628，电流环 80 µs 内跟踪给定（约 1.6 个 PWM 周期）。",
        "电机参数软件辨识两条路线：ST Motor Profiler（MCSDK Workbench 6.3.2，HIL 自动辨识 Rs/Ld/Lq/ψm/Ke/J/B）与 MATLAB 最小二乘数据拟合（无 Profiler 时兜底）。",
        "MATLAB 纯脚本仿真（pmsm_model / foc_closedloop / run_all），含分级硬件实验 L0–L4：V/f 开环 → IF 电流闭环 → SMO 无感观测 → FOC 双闭环。",
        "C 语言实现：clarke/park/svpwm/pid 全部手写，结构体 + 指针 + 位操作，无动态内存分配，可移植到不同 MCU。"
      ],
      "嵌入式": [
        "纯 C 算法库实现（G431 带 FPU）：定点/浮点兼容，采样链参数（采样电阻/运放增益/ADC 零点）集中在 foc_config.h 配置。",
        "PC 端单元测试（gcc）验证 clarke/park/svpwm/pid 各模块，先跑通数学再上硬件；C 语言基础扎实（指针、定点数、寄存器级操作）。",
        "STM32G431 移植与硬件实验：PWM 输出、ADC 采样、编码器/Hall 接口；USART2 连 PC 做 Profiler 调试；安全优先（限流电源、卸负载、逐步上电）。"
      ]
    }
  },
  {
    "name": "STM32H7 EtherCAT 电机主站",
    "category": "电机与控制",
    "desc": "STM32H743 + SOEM 1.3.0 的 EtherCAT 电机控制主站（Keil MDK 工程 SOEM_STM32H7）：LAN8742 PHY 驱动、usart2 调试口、EtherCAT 从站对象字典与 PDO 映射。",
    "tags": [
      "SOEM",
      "EtherCAT",
      "STM32H743",
      "Keil MDK",
      "CAN",
      "电机控制"
    ],
    "path": "D:\\motor\\02_STM32H7_MOTOR",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "电机",
      "嵌入式"
    ],
    "notes": {
      "电机": [
        "把 SOEM EtherCAT 主站移植到 STM32H743：ec_config_init → ec_configdc（DC 分布式时钟）→ ec_config_map(IOmap) 完成从站配置与 PDO 映射。",
        "实现 CiA402 伺服驱动器对象字典与 PDO 映射：SDO 写 0x1C12（同步管理器分配）与 0x1600（RxPDO 映射）——0x6040 控制字、0x607A 目标位置、0x60FF 目标速度、0x6060 运行模式。",
        "实现 CiA402 状态机：读 0x6041 状态字（0x0631/0x0633/0x1637 等），按 startup_step 走 禁止接通→接通→使能→运行 的切换流程。",
        "周期过程数据：ec_send_processdata / ec_receive_processdata 收发 PDO，wkc 校验；伺服使能与目标位置下发（csp 周期同步位置模式）。",
        "C 语言实现协议对接：结构体 + 指针直接映射 PDO 内存，位操作读写控制字/状态字。"
      ],
      "嵌入式": [
        "STM32H743 + LAN8742 PHY：ec_port 接到 CubeMX 的 HAL_ETH_ 接口，ETH MAC/PHY 驱动对接。",
        "裸机 + 定时器中断架构（无 FreeRTOS）：主循环里跑 EtherCAT 状态机，TIM 做周期节拍；核心外设 eth/gpio/tim/usart 初始化。",
        "Keil MDK 工程（SOEM_STM32H7.uvprojx）：J-Link 下载调试、USART2 调试输出；SOEM 1.3.0 源码 + User/Src（ecatuser.c 等）。",
        "工程能力：C 语言实现协议栈对接与状态机（指针、结构体内存布局、寄存器级操作）。"
      ]
    }
  },
  {
    "name": "X-STAR-S STM32G4 FOC 开发板例程",
    "category": "电机与控制",
    "desc": "X-STAR-S STM32G431 FOC 开发板 V103 例程集：MCSDK 6.3.2 FOC 工程（2808 航模电机）、FOC VF/IF/FSMO 三阶段例程、ABZ 编码器与 STO 功能、原理图与用户手册。",
    "tags": [
      "STM32G431",
      "FOC",
      "MCSDK",
      "Encoder",
      "SMO",
      "开发板"
    ],
    "path": "D:\\FOC\\X-STAR-S_G431_FOC_BLDC_V103",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "电机",
      "嵌入式"
    ],
    "notes": {
      "电机": [
        "FOC 三阶段例程：VF 开环（按键 SW3 启停）→ IF 电流闭环 → FSMO 无感观测（滑模），逐步从开环走到无感 FOC。",
        "ST-MCSDK 6.3.2 FOC 工程（Encoder + STO）在 2808 航模电机上调通；含 ABZ 编码器、STO（安全转矩关断）与 Profiler 观测。",
        "开发板原理图与用户手册对照，理解电流采样链（采样电阻+运放）、栅极驱动与保护电路。",
        "C 语言实现 FOC 例程：电流采样、PWM 输出与状态机，位操作配置定时器与 ADC。"
      ],
      "嵌入式": [
        "STM32G431RBT6 的 FOC 硬件平台：电流采样、PWM 调制、编码器/Hall 接口；USART2 串口调试。",
        "Keil / ST 电机库两条开发链路都跑通，对比 MCSDK 黑盒与手写 FOC 的差异。",
        "STO 安全转矩关断与故障保护；按键启停、状态指示等调试功能。"
      ]
    }
  },
  {
    "name": "BMS 电池管理系统（bq769x0 驱动）",
    "category": "电机与控制",
    "desc": "基于 TI bq76920/30/40 的电池管理系统驱动：软件 I2C + CRC8 通信，电芯电压/温度/电流采集、SOC 计算、被动均衡与过压/欠压/过流/短路保护。",
    "tags": [
      "BMS",
      "bq769x0",
      "STM32F1",
      "RT-Thread",
      "I2C",
      "CRC8",
      "SOC",
      "电池保护"
    ],
    "path": "D:\\Project\\BMS",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "嵌入式",
      "电机"
    ],
    "notes": {
      "嵌入式": [
        "实现 bq769x0 驱动（C 语言）：软件 I2C 读写寄存器（含 CRC8 校验，CRC_KEY=0x07），支持单字节/字/块读写；无动态内存分配，用结构体与指针做寄存器组管理。",
        "搭建采集链路：BQ769X0_UpdateCellVolt 电芯电压、UpdateTsTemp 热敏电阻温度（含 NTC 换算）、UpdateCurrent 电流（5mΩ 分流电阻）、UpadteBatVolt 总电压、UpdateDieTemp 芯片温度。",
        "实现保护与中断：过流 OCD（2.2 A · 5 mΩ → 11 mV 阈值）、短路 SCD（10 A → 50 mV）、过压 OVD/欠压 UVD 延时配置；ALERT 引脚 EXTI 中断 + HAL_GPIO_EXTI_Callback 报警回调（AlertOps）验证通过。",
        "实现 SOC 计算：三元锂电芯开路电压-电量表（重新排序）+ 二分查找算法；被动均衡 BQ769X0_CellBalanceControl 与充放电 MOS 控制 ControlDSGOrCHG。",
        "搭建平台：STM32F1xx HAL + RT-Thread（rt_thread_mdelay 延时 / rtdbg 日志，任务调度与延时）；板级配置 bms_config.h；配套 Qt 上位机 bmsUI。"
      ],
      "电机": [
        "实现电池管理系统（bq76920/30/40 驱动）：电芯电压/电流/温度采集 → 过压欠压过流过温保护 → 充放电 MOS 通断控制，配合电机驱动的母线供电保护。",
        "设计电流采样与阈值计算：按分流电阻 5 mΩ 换算 OCD/SCD 阈值（OCD 11 mV / SCD 50 mV），与电机驱动过流保护配合验证通过。",
        "实现 SOC 估算：三元锂电芯开路电压查表 + 二分查找算法，为整机能量管理与续航估算提供数据。",
        "实现被动均衡（BQ769X0_CellBalanceControl）与充放电 MOS 控制（ControlDSGOrCHG），配合 BMS 保护的电池充放电管理。",
        "RT-Thread 任务调度：用 rt_thread_mdelay 做 BMS 采集周期延时、rtdbg 输出日志；任务间用信号量/消息队列同步，保障电池数据采集与保护动作的实时性。",
        "C 语言实现：结构体 + 指针做寄存器组管理，位操作配置保护阈值与状态位。"
      ]
    }
  },
  {
    "name": "hyBot 轮式拣选机器人",
    "category": "机器人系统",
    "desc": "Jetson AGX Orin + STM32H743ZI + ROS 2 Humble 的拣选机器人：三端分工（VMware 开发机 / Jetson 实机 / Windows 烧录）、picking 拣选链路与架构文档。",
    "tags": [
      "ROS2 Humble",
      "Jetson AGX Orin",
      "STM32H743",
      "picking",
      "Docker",
      "RViz"
    ],
    "path": "https://github.com/7ruman/hyBot",
    "repo": "https://github.com/7ruman/hyBot",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "机器人整机",
      "导航",
      "嵌入式",
      "视觉"
    ],
    "notes": {
      "机器人整机": [
        "独立搭建 Jetson AGX Orin + STM32H743ZI + ROS 2 Humble 的拣选机器人项目：三端分工（VMware Ubuntu 开发 / Jetson 实机 / Windows 固件烧录），含 Docker 环境与一键配置脚本。",
        "设计 hybot_bringup 功能包与 launch（bringup / display / picking），config 下分 network / picking / robot / stm32 四份配置；输出机器人软件架构图与拣选 roadmap 文档。",
        "环境可复现：check_vm_env / setup_vm_all / verify_hybot 校验脚本 + sessions 开发日志，换机可一键重建环境。"
      ],
      "导航": [
        "ROS 2 Humble 下搭 picking 拣选链路启动包（picking.launch.py）与 RViz 配置，配合 bringup 拉通实机节点。",
        "配置管理：network / picking / robot 独立 YAML，参数化网络与任务配置。"
      ],
      "嵌入式": [
        "STM32H743ZI 固件侧与 Jetson 联动：stm32.yaml 配置、固件烧录流程（firmware/README）。",
        "开发环境一键脚本：install_ros2_humble.sh / setup_env.sh，把 ROS 2 安装与工作空间构建自动化。"
      ],
      "视觉": [
        "拣选任务的视觉与平台架构：平台架构文档（Jetson / STM32 / VMware / Windows 四张详细架构图）。"
      ]
    }
  },
  {
    "name": "语音副驾 voice-copilot",
    "category": "AI 智能体",
    "desc": "本地语音副驾：WASAPI 回环采集系统输出（只听对方），本地 faster-whisper 转写 + 大模型实时生成可照念的回答，音频不出本机。",
    "tags": [
      "WASAPI",
      "faster-whisper",
      "LLM",
      "本地部署",
      "Python",
      "音频回环"
    ],
    "path": "https://github.com/7ruman/voice-copilot",
    "repo": "https://github.com/7ruman/voice-copilot",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "大模型",
      "AI Agent"
    ],
    "notes": {
      "大模型": [
        "本地语音副驾：WASAPI 回环采集系统输出流（不是麦克风），本地 faster-whisper 转写 → 碎句合并 → 大模型生成可直接照念的回答。",
        "核心设计：只听对方不听自己；音频不出本机（本地转写），支持大模型多路对比与模型切换。",
        "工程化：启动/安装依赖/GPU 加速 bat 一键脚本、selftest 自检、模型对比工具。"
      ],
      "AI Agent": [
        "实时链路：音频采集 → 转写 → 提问识别 → 大模型生成回答 → 置顶控制台展示，全流程本地化。",
        "工具与调试：probe_web / llm_web / mock_chat 页面做验证与对比，模型对比脚本评估不同 LLM 的回复质量。"
      ]
    }
  },
  {
    "name": "AS6500 TDC 驱动",
    "category": "嵌入式 ECU",
    "desc": "AS6500 时间数字转换器（TDC）的 C 驱动：SPI 通信接口、全部寄存器读写、测量启动/停止、四通道数据读取、超时与中断回调。",
    "tags": [
      "AS6500",
      "TDC",
      "SPI",
      "C",
      "驱动开发",
      "中断"
    ],
    "path": "https://github.com/7ruman/myPrjs",
    "repo": "https://github.com/7ruman/myPrjs",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "嵌入式"
    ],
    "notes": {
      "嵌入式": [
        "AS6500 时间数字转换器（TDC）驱动：完整 SPI 通信接口实现，支持全部寄存器读写操作。",
        "测量控制：测量启动/停止控制、四通道数据读取、可配置超时时间与测量参数、中断回调机制。",
        "C 驱动封装：AS6500_Instance 结构体 + AS6500_Init 初始化 + API 调用；配套 main.c 示例使用代码。"
      ]
    }
  },
  {
    "name": "点光源 pointlight",
    "category": "硬件设计",
    "desc": "点光源控制器（FPGA 实现）：Gowin 高云 FPGA 工程（gw_gao / ao_control 等 RTL），完整源码合成与实现工程。",
    "tags": [
      "FPGA",
      "Gowin",
      "Verilog",
      "点光源",
      "RTL"
    ],
    "path": "https://github.com/7ruman/pointlight",
    "repo": "https://github.com/7ruman/pointlight",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "硬件设计"
    ],
    "notes": {
      "硬件设计": [
        "点光源控制器 FPGA 实现（Gowin 高云 FPGA）：fpga_project.gprj 工程，含综合/实现与 RTL 源码。",
        "RTL 设计：ao_control / ao_expression / 参数模块等，构成点光源控制逻辑。",
        "完整工程：综合与实现产物（gwsynthesis / impl），可直接打开修改与重编译。"
      ]
    }
  },
  {
    "name": "通话助手 CallCopilot",
    "category": "AI 智能体",
    "desc": "Windows 上位机：微信/钉钉/腾讯会议通话时把对方说的话实时转文字，识别出提问就自动用大模型生成可照念的回答，外语自动翻译成中文。",
    "tags": [
      "Python",
      "语音识别",
      "LLM",
      "桌面应用",
      "实时转写",
      "翻译"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\call-copilot",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "大模型",
      "AI Agent"
    ],
    "notes": {
      "大模型": [
        "通话助手 CallCopilot：实时把通话对方的话转成文字，识别出提问就自动用大模型生成可照念的回答；外语自动翻译成中文同时显示。",
        "界面：深色/浅色双主题、无边框圆角窗口、侧边栏导航、四种页面，通话时置顶不被遮挡。"
      ],
      "AI Agent": [
        "实时链路：通话音频 → 转写 → 提问识别 → 大模型生成回答 → 桌面悬浮窗展示 → 外语翻译。",
        "工程化：无边框窗口置顶、深色/浅色双主题、截图与文档。"
      ]
    }
  },
  {
    "name": "AI 试穿 virtual-tryon",
    "category": "机器学习",
    "desc": "拍一张全身照 + 粘贴商品链接，看到自己穿上的样子（比例正确）；一键切换造型与背景；可拖动环绕、能走路的 3D 搭配展示。",
    "tags": [
      "AI 试穿",
      "3D",
      "图像生成",
      "比例",
      "虚拟试穿"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\virtual-tryon",
    "repo": "",
    "private": true,
    "status": "planning",
    "role": "独立完成",
    "directions": [
      "机器学习",
      "视觉"
    ],
    "notes": {
      "机器学习": [
        "AI 试穿：全身照 + 商品链接 → 生成穿上后的效果；关键难点是比例正确（人体与服装的尺寸对齐）。",
        "造型与背景一键切换，可拖动环绕、能走路的 3D 搭配展示；当前处于 P0（比例地基）阶段，有 ARCHITECTURE 设计文档。"
      ],
      "视觉": [
        "比例地基：人体关键点与服装尺寸对齐，解决「穿上不像」的比例问题。",
        "3D 展示：3D 搭配与动作（能走路），可拖动环绕。"
      ]
    }
  },
  {
    "name": "stock-tool 选股工具",
    "category": "Web 与工具",
    "desc": "A股/美股选股工具：按价格与技术条件从全市场筛出候选名单；Tauri + Web，数据层 + 选股引擎 + 大环境仪表盘 + 三个页面已跑通。",
    "tags": [
      "Tauri",
      "Web",
      "选股",
      "Python",
      "数据",
      "界面"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\stock-tool",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "工具"
    ],
    "notes": {
      "工具": [
        "A股/美股选股工具：按价格与技术条件从全市场筛选候选名单，数据层 + 选股引擎 + 大环境仪表盘 + 三个页面已跑通（本机实测真实数据）。",
        "界面方向 Tauri + Web，苹果风；每步都能看到界面状态。"
      ]
    }
  },
  {
    "name": "capability-hub 能力底座",
    "category": "AI 智能体",
    "desc": "给 AI agent 用的能力底座：采集 GitHub/arXiv/Crossref/OpenAlex/Semantic Scholar/Hacker News，沉淀 vault 知识库，抓取任意网页转可读文本。",
    "tags": [
      "Agent",
      "采集",
      "知识库",
      "检索",
      "Node.js"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\capability-hub",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "AI Agent",
      "大模型"
    ],
    "notes": {
      "AI Agent": [
        "能力底座 capability-hub：把「最新外部信息」和「跨会话记忆」变成可随时调用的本地工具，采集 GitHub 新项目 / arXiv 论文 / Crossref / OpenAlex / Semantic Scholar / Hacker News。",
        "沉淀 vault 知识库：按日期的情报摘要 + 手写笔记 + 自动索引 + 全文检索；任意网页转可读文本并可存档。"
      ],
      "大模型": [
        "知识库与检索：自动索引 + 全文检索，为 agent 提供跨会话记忆与证据。",
        "信息采集：多源数据（arXiv/Crossref/OpenAlex/语义学者/HN/GitHub）合并去重与来源健康标注。"
      ]
    }
  },
  {
    "name": "local-llm 本地模型",
    "category": "大模型",
    "desc": "本机可跑的本地大模型结论与使用说明：硬件实测、模型选型与运行方案（Ollama / llama.cpp / vLLM）。",
    "tags": [
      "本地模型",
      "Ollama",
      "量化",
      "选型"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\local-llm",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "大模型"
    ],
    "notes": {
      "大模型": [
        "本机可跑模型的实测结论：CPU/内存/GPU（RTX 3070 Ti Laptop 8GB 显存）/磁盘/网络的实测与模型选型。",
        "运行方案对比与量化建议，含本地 9B 级模型的报告生成分节策略。"
      ]
    }
  },
  {
    "name": "team-workbench-ui 团队工作台",
    "category": "Web 与工具",
    "desc": "给「机器人研发·团队工作台」加一层现代设计系统与动效；只改表现层，业务逻辑一行没动，数据/权限/接口完全不变。",
    "tags": [
      "UI",
      "设计系统",
      "动效",
      "Web",
      "CSS"
    ],
    "path": "D:\\DSH Desktop\\myprjs\\team-workbench-ui",
    "repo": "",
    "private": true,
    "status": "active",
    "role": "独立完成",
    "directions": [
      "工具"
    ],
    "notes": {
      "工具": [
        "团队工作台 UI 美化插件：给 http://127.0.0.1:8765/ 的「机器人研发·团队工作台」加一层现代设计系统与动效。",
        "只改表现层，业务逻辑（team.js / library.js / project-hub.js / mobile.js / lan.js / server.py）一行没动，数据、权限、接口完全不变。"
      ]
    }
  }
];
