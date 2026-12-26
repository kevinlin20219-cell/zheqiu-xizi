// 移动模式抽象（需求：步行 + 骑行；坐船只预留接口，现在不做）。
// 每个模式的数字全部来自 constants.json；新增模式只在这里登记，镜头和展开逻辑只认这个接口。

export function createModes(C, layout) {
  const walkSpeed = C.walkSpeedPerHero * C.heroHeight;
  return Object.freeze({
    walk: Object.freeze({
      id: 'walk', speed: walkSpeed, radius: C.walkRadius, step: C.walkStep, reveal: C.revealRadius.walk,
      canStand: (x, z) => !layout.inWater(x, z),
    }),
    bike: Object.freeze({
      id: 'bike', speed: walkSpeed * C.bikeSpeedFactor, radius: C.bikeRadius, step: C.bikeStep, reveal: C.revealRadius.bike,
      canStand: (x, z) => !layout.inWater(x, z),
      // 只能在租车点上下车（layout.rentals）
    }),
    boat: Object.freeze({
      id: 'boat', reserved: true,             // 预留：码头 layout.docks、水面 layout.water 已在数据里
      canStand: (x, z) => layout.inWater(x, z),
    }),
  });
}

// 镜头跟随目标抽象：小人、自行车、以后的船都实现 { position(): [x, z], heading(): 罗盘角 }
export function followTarget(getPos, getHeading) {
  return Object.freeze({ position: getPos, heading: getHeading });
}
