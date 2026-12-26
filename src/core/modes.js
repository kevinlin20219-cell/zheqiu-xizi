export function createModes(C, layout) {
    const walkSpeed = C.walkSpeedPerHero * C.heroHeight;
    return Object.freeze({
        walk: Object.freeze({
            id: 'walk',
            speed: walkSpeed,
            radius: C.walkRadius,
            step: C.walkStep,
            reveal: C.revealRadius.walk,
            canStand: (x, z)=>!layout.inWater(x, z)
        }),
        bike: Object.freeze({
            id: 'bike',
            speed: walkSpeed * C.bikeSpeedFactor,
            radius: C.bikeRadius,
            step: C.bikeStep,
            reveal: C.revealRadius.bike,
            canStand: (x, z)=>!layout.inWater(x, z)
        }),
        boat: Object.freeze({
            id: 'boat',
            reveal: C.revealRadius.boat,
            canStand: (x, z)=>layout.inWater(x, z)
        })
    });
}
export function followTarget(getPos, getHeading) {
    return Object.freeze({
        position: getPos,
        heading: getHeading
    });
}
