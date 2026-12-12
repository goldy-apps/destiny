const assert=require('node:assert/strict');
const {Solar,Lunar}=require('lunar-javascript');
const {astro}=require('iztro');
const solar=Solar.fromYmdHms(2000,8,16,3,30,0);
const lunar=solar.getLunar();
const eight=lunar.getEightChar();eight.setSect(2);
for(const p of ['Year','Month','Day','Time']){assert.equal(eight['get'+p]().length,2);for(const m of ['ShiShenGan','HideGan','ShiShenZhi','NaYin','DiShi','XunKong'])assert.equal(typeof eight['get'+p+m],'function',p+m)}
const yun=eight.getYun(0,2);const days=yun.getDaYun(10);assert.ok(days.length>=9);assert.ok(days[1].getLiuNian().length>0);assert.equal(days[1].getLiuNian()[0].getLiuYue().length,12);assert.ok(days[1].getXiaoYun().length>0);
const a=astro.bySolar(solar.toYmd(),2,'female',true,'zh-CN');assert.equal(a.palaces.length,12);const h=a.horoscope('2026-12-12',6);for(const s of ['decadal','yearly','monthly','daily','hourly']){assert.ok(h[s],s);assert.equal(h[s].palaceNames.length,12,s)}
const back=Lunar.fromYmdHms(lunar.getYear(),lunar.getMonth(),lunar.getDay(),3,30,0).getSolar();assert.equal(back.toYmd(),solar.toYmd());
console.log('Engine smoke tests passed. Independent chart and real-device verification still required.');
