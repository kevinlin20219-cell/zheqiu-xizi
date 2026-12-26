export const SHAPES = {
    maple: ()=>{
        const p = [], lobes = [
            90,
            30,
            150,
            -20,
            200
        ];
        for(let i = 0; i < 60; i++){
            const a = -90 + i / 60 * 360, d = Math.min(...lobes.map((l)=>Math.abs(((a - l) % 360 + 540) % 360 - 180))), r = a > -110 && a < -70 ? 0.1 : 0.2 + 0.32 * Math.max(0, 1 - d / 34) ** 1.4;
            p.push([
                Math.cos(a * Math.PI / 180) * r,
                Math.sin(a * Math.PI / 180) * r + 0.06
            ]);
        }
        return p;
    },
    plane: ()=>{
        const p = [], lobes = [
            90,
            25,
            155
        ];
        for(let i = 0; i < 54; i++){
            const a = -90 + i / 54 * 360, d = Math.min(...lobes.map((l)=>Math.abs(((a - l) % 360 + 540) % 360 - 180))), r = a > -115 && a < -65 ? 0.14 : 0.26 + 0.24 * Math.max(0, 1 - d / 48);
            p.push([
                Math.cos(a * Math.PI / 180) * r,
                Math.sin(a * Math.PI / 180) * r + 0.04
            ]);
        }
        return p;
    },
    ginkgo: ()=>{
        const p = [
            [
                0.03,
                -0.5
            ],
            [
                -0.03,
                -0.5
            ]
        ];
        for(let i = 0; i <= 24; i++){
            const a = 90 + 62 - i / 24 * 124, rr = 0.86 - (Math.abs(a - 90) < 6 ? 0.16 : 0) - 0.04 * Math.sin(i * 1.7) ** 2;
            p.push([
                Math.cos(a * Math.PI / 180) * rr * 0.62,
                -0.5 + Math.sin(a * Math.PI / 180) * rr * 0.62 + 0.38
            ]);
        }
        return p;
    },
    oval: ()=>{
        const p = [];
        for(let i = 0; i < 28; i++){
            const a = -Math.PI / 2 + i / 28 * Math.PI * 2;
            p.push([
                Math.cos(a) * 0.27,
                Math.sin(a) * 0.48 + (Math.sin(a) > 0 ? 0.03 * Math.sin(a) : 0)
            ]);
        }
        return p;
    },
    willow: ()=>{
        const p = [];
        for(let i = 0; i <= 16; i++){
            const t = i / 16;
            p.push([
                0.13 * Math.sin(Math.PI * t) ** 0.9,
                t - 0.5
            ]);
        }
        for(let i = 15; i >= 1; i--){
            const t = i / 16;
            p.push([
                -0.13 * Math.sin(Math.PI * t) ** 0.9,
                t - 0.5
            ]);
        }
        return p;
    }
};
