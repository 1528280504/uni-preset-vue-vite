export const fitnessActions = [
  {
    id: 'squat',
    name: '深蹲',
    icon: '🦵',
    category: '下肢',
    level: '入门',
    target: '臀腿',
    scene: '居家训练',
    duration: '8-12次 / 组',
    sets: '3组 × 12次',
    summary: '练下肢力量和稳定性，是最适合新手的基础动作之一。',
    cues: [
      '双脚与肩同宽，脚尖微微朝外',
      '下蹲时膝盖朝向脚尖方向',
      '起身时收紧核心，保持背部稳定'
    ],
    mistakes: [
      '下蹲深度不足',
      '膝盖内扣',
      '起身时身体前倾过多'
    ],
    tips: [
      '先慢速完成动作，再追求次数',
      '可以对镜练习，观察膝盖和髋部轨迹'
    ]
  },
  {
    id: 'pushup',
    name: '俯卧撑',
    icon: '💪',
    category: '上肢',
    level: '入门',
    target: '胸肩臂',
    scene: '居家训练',
    duration: '6-10次 / 组',
    sets: '3组 × 10次',
    summary: '最常见的上肢训练动作，能快速暴露核心和肩胛控制问题。',
    cues: [
      '双手略宽于肩，身体保持一条直线',
      '下放时肘部微微向后',
      '核心收紧，避免塌腰'
    ],
    mistakes: [
      '塌腰',
      '手肘外翻过大',
      '下放深度不足'
    ],
    tips: [
      '力量不足时可先做跪姿版本',
      '拍侧面视频更容易看出身体是否成一直线'
    ]
  },
  {
    id: 'plank',
    name: '平板支撑',
    icon: '🧘',
    category: '核心',
    level: '入门',
    target: '核心',
    scene: '居家训练',
    duration: '30-60秒',
    sets: '3组 × 30秒',
    summary: '高频核心训练动作，重点不在时长，而在姿态稳定性。',
    cues: [
      '手肘在肩正下方',
      '头、背、臀保持一条直线',
      '腹部收紧，不要耸肩'
    ],
    mistakes: [
      '塌腰',
      '臀部抬得过高',
      '肩膀耸起'
    ],
    tips: [
      '不要为了时长牺牲姿态',
      '宁可缩短时间，也要保证动作标准'
    ]
  },
  {
    id: 'lunge',
    name: '弓步蹲',
    icon: '🦿',
    category: '下肢',
    level: '进阶入门',
    target: '臀腿',
    scene: '居家训练',
    duration: '左右各8次 / 组',
    sets: '3组 × 10次/侧',
    summary: '适合训练下肢控制与左右稳定性，常见问题是平衡和膝盖轨迹。',
    cues: [
      '前脚踩稳，后脚自然点地',
      '身体保持稳定下沉',
      '前侧膝盖方向与脚尖一致'
    ],
    mistakes: [
      '重心不稳左右晃动',
      '前膝过度前移或内扣',
      '步幅过小'
    ],
    tips: [
      '先从徒手开始，稳定后再加负重',
      '注意两侧动作是否明显不均衡'
    ]
  }
]

export const getActionById = (id) => fitnessActions.find(item => item.id === id)
