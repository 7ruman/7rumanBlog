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
      "嵌入式"
    ],
    "notes": {
      "机器人整机": [
        "主导 5 台轮式人形上下料机器人（Pickbot）整机交付：全向底盘 + 升降立柱 + 六轴机械臂 + 吸附/夹爪末端 + 腕部相机的完整软硬件集成，输出 133 份工程文档（需求规格、系统架构、机械/硬件/软件/测试与验收）。",
        "设计整机分层架构：STM32 下位机（实时控制）+ ROS 2 Humble 上位机（SLAM/Nav2/业务），FreeRTOS 任务调度与通信协议（心跳/主反馈/急停/下行授权）自研。",
        "打通「语音取送」整机业务闭环：点击界面一次完成定位 → 导航 → 货架法向对准 → 相机识别 → 气泵吸附 → 返回点播报，含失败回滚与安全降级。",
        "建立整机验收体系：REQ-01~07 需求 / TC-01~10 测试双向追溯矩阵，逐台记录五台配置基线、装配履历与测试证据，输出单台/汇总测试报告。",
        "安全与降级：执行前做通讯新鲜度/下行授权/急停/控制权四重检查，传感器超时 150 ms 立即停车，定位越界进入零速核对。"
      ],
      "导航": [
        "独立实现 ROS 2 Humble 建图-定位-导航全链路：SLAM Toolbox 建图 → 保存 2D 栅格地图 → 加载地图 → AMCL 手动重定位。",
        "搭建 Nav2 全向导航：DWB/RPP 规划、全局/局部代价地图分层（全局保留静态地图+雷达，局部仅用实时雷达+膨胀层），按导航开始时机构姿态动态计算保护轮廓（机械臂/吸盘外沿 + 5 cm 缓冲）。",
        "实现高精度到站控制：药架法向对齐（末段 0.4 m 减速 → 10° 内微调到 0.03 rad → 全向平移 8 cm/s → 10 cm 停车），含停车核对、超时与越界保护。",
        "接入 MID-360 雷达 + 内置 IMU、FAST-LIO 里程计/TF 与真实测距激光投影，处理 map→odom→base_link→雷达 frame 完整 TF 链与多发布者冲突。",
        "解决代价地图工程问题：扫描平面允许随 map/odom 的 Z 偏移、`+inf` 参与清除旧雷达障碍、`footprint_padding=0` 避免重复加余量。"
      ],
      "机械臂": [
        "六轴机械臂（R1–R6）+ 升降（H1/H2）控制链路自研：关节目标、使能/失能、零点写入、夹爪开合与气泵吸附；基于实时反馈角度增量步进（默认 1°，可调 0.1°–5°）。",
        "实现关节限位、反馈新鲜度检查与零点现场确认；运动前检查通讯新鲜度/下行授权/急停/控制权。",
        "末端集成吸附与夹爪两种方案，整机保护轮廓含机械臂与吸盘外沿。",
        "遥操作与调试：底盘全向点动、升降定高、关节逐台点动，键盘快捷键全套控制，150 ms 界面超时自动停车。"
      ],
      "视觉": [
        "腕部相机手眼标定与视觉识别：按药盒坐标 + 货架朝向反算观测站位（预期光学深度 35 cm、允许半径 10 cm），识别「盐酸氨基葡萄糖胶囊」。",
        "识别失败的证据留存：保存 recognition_failed.png 及对应相机地图位姿、关节与错误原因。",
        "视觉与业务联动：识别成功后依据实时距离控制开泵与平滑接近，气压/吸附确认后 R6 抬升 10°、后退 20 cm。"
      ],
      "嵌入式": [
        "STM32 下位机（实时控制）+ ROS 2 上位机双端架构：通讯协议含心跳、主反馈、急停与下行授权状态，上位机授权后才允许下发动作。",
        "FreeRTOS 多任务调度：底盘速度、升降、关节与末端控制独立任务，超时停车（150 ms 无新指令立即停止）。",
        "通讯新鲜度双检（源时间 + 实际接收时间），传感器状态标「未知」而非假定在线。",
        "键盘使能开关、串口/网口协议解析与点动控制。"
      ]
    }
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
      "硬件设计": "Altium 原理图 + PCB 双层板，PMS150G_C8725_LED 板载电路完整工程文件。"
    }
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
      "硬件设计": "PDN 阻抗 |Z(f)|、有损通道插损 S21、眼图实时仿真，DDR4-3200 预设与 18 项物理自检。"
    }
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
      "电机": "FOC 技术树与面试库、电机学习路线、参数计算网页，零依赖可离线打开。",
      "机械臂": "正向运动学、万向节死锁 3D 演示、URDF 速查。"
    }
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
        "限位保护与安全策略：软限位、超限拒动、异常状态急停。",
        "teleop 遥操作 SDK：主从映射、安全裕度限幅，用于数据采集与真机调试。"
      ],
      "视觉": [
        "在 Jetson 上部署 CUDA / PyTorch 推理环境（驱动、CUDA、torch 与依赖版本对齐），解决边缘端推理的运行时依赖问题。",
        "视觉感知 → 抓取位姿 → 机械臂执行的整机链路打通：相机采集、目标检测、位姿估计到运动指令的可复现流程。",
        "推理性能与稳定性：模型加载、显存占用与推理时延的现场调试。"
      ]
    }
  },
  {
    "name": "STM32+ROS 量产机器人",
    "category": "机器人系统",
    "desc": "量产架构方案 A：轮式底盘 + 7-DOF 仿生上肢 + 灵巧手 + 滑轨立柱 + 快换板，处于架构与选型收敛阶段。",
    "tags": [
      "STM32",
      "ROS2",
      "FreeRTOS",
      "机械臂"
    ],
    "path": "D:\\STM32_ROS",
    "repo": "https://github.com/7ruman/stm32-ros",
    "private": true,
    "status": "planning",
    "directions": [
      "机器人整机",
      "嵌入式",
      "机械臂",
      "导航"
    ],
    "notes": {
      "机器人整机": [
        "独立设计量产架构方案 A：轮式底盘 + 7-DOF 仿生上肢 + 灵巧手 + 滑轨立柱 + 快换板，完成整机布局与关节模组选型。",
        "搭建 STM32 下位机 + ROS 2 上位机的双端架构，FreeRTOS 实时任务调度，控制周期与通信链路可测。",
        "设计 7-DOF 仿生上肢运动链与灵巧手集成方案，含关节模组选型、限位与安全降级策略。",
        "完成轮式底盘差速/舵轮方案对比与 ROS 2 导航栈选型，输出整机架构与选型收敛文档。",
        "用 Gazebo 做参数网格扫测：80 组（力 20–200 N × 高度 0.2–1.6 m × 时长 1.0 s）抗倾覆稳定性仿真，定位异常工况并复测。"
      ],
      "嵌入式": [
        "设计 STM32 下位机（实时控制）+ ROS 2 上位机的双端架构：下位机负责关节/底盘实时闭环，上位机负责感知/规划/业务调度，两端通过定制通信协议对接（心跳、主反馈、急停、下行授权状态）。",
        "FreeRTOS 任务分级：控制任务（关节闭环、底盘速度）高优先级、通信解析与状态上报独立任务，任务间用队列/信号量同步，保证控制周期不被通信阻塞。",
        "实现通信链路的安全语义：上行心跳与主反馈双通道 + 下行需上位机授权才生效，急停状态位即时置位；通讯心跳超时立即进入安全停车。",
        "外设与总线驱动：多路电机 CAN 总线、编码器反馈采集、限位/急停 IO、传感器串口接入，驱动层与业务层分离便于跨机型复用。",
        "建立控制周期与通信链路的可测性：周期抖动、通信时延、丢包率可观测，参数（控制频率、超时阈值、速度限幅）集中配置并版本化。"
      ],
      "机械臂": [
        "7-DOF 仿生上肢运动链设计与实现：关节模组选型（电机+减速器+编码器）→ 运动学建模 → 关节限位与软限位约束，支持零位标定与零点写入。",
        "灵巧手集成：末端配置多指灵巧手，定义手部动作指令与抓握状态回读；与上肢 7-DOF 联动完成抓取-搬运-放置的完整动作序列。",
        "关节模组选型：按负载/转速/精度/体积做方案对比，确定模组规格与减速比，输出选型收敛文档。",
        "安全设计：关节限位、超时保护与安全降级策略；运动中若指令超时或异常状态立即停止并保持位置。"
      ],
      "导航": [
        "轮式底盘方案选型：差速 vs 舵轮两种底盘的对比（转弯半径、定位精度、成本、维护），确定适用于本机型的方案并输出选型结论。",
        "ROS 2 导航栈搭建：地图构建 → 定位 → 路径规划 → 速度控制链路，配合雷达与里程计完成 TF 树配置（map→odom→base_link）。",
        "运动控制接入：底盘速度指令接口与下位机 CAN 总线对接，含速度限幅、超时停车与安全降级。",
        "导航与整机协同：导航发起的运动需与上肢/立柱状态协调（如运动时立柱保持在安全高度）。"
      ]
    }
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
      "机械臂": "SO-100 类机械臂 SDFormat 仿真描述与 URDF 建模。",
      "机器学习": "训练数据管线（Lerobot），示教数据采集与格式转换。"
    }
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
        "完成 D435 胸相机手眼标定与抓取成功率评测。"
      ],
      "视觉": [
        "左臂抓取视觉链路：sku_detector（目标检测）→ grasp_pose（抓取位姿求解）→ grasp_executor（抓取执行），三段式模块化，便于单独替换与调试。",
        "D435 胸相机手眼标定与位姿变换：相机坐标系 → 机械臂基座坐标系的外参标定，输出抓取位姿。",
        "抓取成功率评测：按目标物与摆放姿态统计成功/失败，定位失败模式（检测漏检、位姿偏差、抓取偏心）。",
        "视觉与执行联动：检测结果、抓取位姿与执行器状态可追溯，失败时保留现场证据便于复现。"
      ],
      "机械臂": [
        "xArm 双臂协调控制：左右两臂的指令分发、状态回读与冲突检查，约束两臂活动范围避免互撞。",
        "抓取执行器控制：夹爪开合与抓取状态回读，配合视觉位姿完成接近-闭合-抬起-放置动作序列。",
        "轨迹规划与碰撞避让：基于当前姿态规划接近路径，保留安全裕度。",
        "与产线协同：按产线节拍执行抓取-输送-放置循环。"
      ]
    }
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
      "机械臂": "OYMotion OHand 灵巧手控制 SDK（头文件 + 静态库 + 示例）与 roh_gen2 固件。",
      "嵌入式": "roh_gen2 固件与灵巧手通信协议实现。"
    }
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
      "电机": "FOC 磁场定向控制资料库：PMSM/BLDC 数学模型、Simulink 仿真与参数整定方法。"
    }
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
      "电机": "SOEM 主站移植到 STM32H743，EtherCAT 伺服驱动器通信与 PDO 映射。",
      "嵌入式": "STM32H743 + FreeRTOS 下的 EtherCAT 主站，实时任务与网络中断。"
    }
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
      "嵌入式": "HJ50 通用 ECU 固件（C），422/485/CAN 多总线，配套上位机监控。"
    }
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
      "嵌入式": "STM32 ECU 示例：CubeMX 工程、Keil MDK 构建、基础通信与控制。"
    }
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
      "嵌入式": "Ori 通用 ECU 扩展板变体：ECU 固件移植与硬件适配。"
    }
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
      "大模型": "AI Agent 框架，LLM 编排与多步任务执行。",
      "AI Agent": "Python Agent 框架：工具注册、上下文管理与可扩展工作流。"
    }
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
      "AI Agent": "AI 工作流任务分解：把自然语言目标拆成可执行步骤。",
      "大模型": "基于 LLM 的任务规划与步骤生成。"
    }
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
      "工具"
    ],
    "notes": {
      "工具": "零依赖 HTML 工具：按配置生成 EtherCAT 通信代码。",
      "电机": "EtherCAT 从站对象字典与 PDO 映射代码生成。"
    }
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
      "工具"
    ],
    "notes": {
      "工具": "零依赖 HTML 工具：Keil 工程配置与构建流程集成。",
      "嵌入式": "Keil MDK 工程管理与 STM32 编译工具链配置。"
    }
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
      "工具": "Electron + Node.js 桌面应用：周报自动汇总与格式化输出。"
    }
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
      "工具": "Java + H5 钉钉微应用：审批流对接与消息通知。"
    }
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
      "工具": "Markdown 驱动、零依赖静态站点：文章系统 + 项目集 + 3D 机器人展示。"
    }
  }
];
