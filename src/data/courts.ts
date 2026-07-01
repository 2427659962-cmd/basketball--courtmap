export type HeatLevel = 'hot' | 'warm' | 'cool' | 'empty';

export interface Court {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  isFree: boolean;
  onlineCount: number;
  courts: number;
  surface: 'asphalt' | 'rubber' | 'hardwood' | 'concrete';
  lighting: boolean;
  heatLevel: HeatLevel;
  openHours: string;
  tags: string[];
  photos?: string[];
  userSubmitted?: boolean;
}

export function getHeatLabel(level: HeatLevel): string {
  const labels: Record<HeatLevel, string> = {
    hot: '火热', warm: '适中', cool: '清闲', empty: '空场',
  };
  return labels[level];
}

export function getHeatFromCount(count: number): HeatLevel {
  if (count >= 20) return 'hot';
  if (count >= 10) return 'warm';
  if (count >= 1) return 'cool';
  return 'empty';
}

export const courts: Court[] = [
  { id: '1', name: '人民广场篮球场', address: '黄浦区人民大道 201 号', lat: 31.2304, lng: 121.4737, isFree: true, onlineCount: 28, courts: 4, surface: 'asphalt', lighting: true, heatLevel: 'hot', openHours: '06:00 - 22:00', tags: ['夜场灯光', '全天开放', '停车方便'] },
  { id: '2', name: '静安体育公园', address: '静安区武定路 1003 号', lat: 31.2368, lng: 121.4480, isFree: true, onlineCount: 15, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 21:30', tags: ['橡胶地面', '设施完善', '附近地铁'] },
  { id: '3', name: '徐汇滨江篮球公园', address: '徐汇区龙腾大道 3045 号', lat: 31.1985, lng: 121.4619, isFree: true, onlineCount: 6, courts: 3, surface: 'asphalt', lighting: false, heatLevel: 'cool', openHours: '08:00 - 20:00', tags: ['江边风景', '白天为主', '宽敞场地'] },
  { id: '4', name: '张江科学城球场', address: '浦东新区碧波路 690 号', lat: 31.2013, lng: 121.5956, isFree: false, onlineCount: 22, courts: 6, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内场馆', '木地板', '专业设施', '付费'] },
  { id: '5', name: '杨浦体育场外场', address: '杨浦区花园路 2601 号', lat: 31.2620, lng: 121.5253, isFree: true, onlineCount: 0, courts: 2, surface: 'concrete', lighting: false, heatLevel: 'empty', openHours: '06:00 - 22:00', tags: ['免费开放', '白天为主'] },
  { id: '6', name: '普陀中环篮球广场', address: '普陀区金沙江路 1555 号', lat: 31.2501, lng: 121.4005, isFree: true, onlineCount: 11, courts: 2, surface: 'asphalt', lighting: true, heatLevel: 'warm', openHours: '07:00 - 22:00', tags: ['夜场灯光', '社区球场'] },
  { id: '7', name: '虹桥综合体育馆', address: '闵行区申贵路 999 号', lat: 31.1946, lng: 121.3588, isFree: false, onlineCount: 18, courts: 4, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '08:00 - 22:00', tags: ['室内场馆', '木地板', '付费', '空调'] },
  { id: '8', name: '长宁新泾公园球场', address: '长宁区天山西路 580 号', lat: 31.2114, lng: 121.3877, isFree: true, onlineCount: 4, courts: 1, surface: 'asphalt', lighting: false, heatLevel: 'cool', openHours: '06:00 - 21:00', tags: ['公园内', '免费', '适合训练'] },
];

export const CITY_COURTS: Record<string, Court[]> = {
  '上海': [
    { id: 'sh_01', name: '静安体育公园篮球场', address: '静安区武定路1003号', lat: 31.2352, lng: 121.4421, isFree: true, onlineCount: 15, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'sh_02', name: '洛克公园(世博源店)', address: '浦东新区世博大道1368号', lat: 31.1832, lng: 121.4912, isFree: false, onlineCount: 28, courts: 4, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'sh_03', name: '徐家汇公园篮球场', address: '徐汇区肇嘉浜路889号', lat: 31.1964, lng: 121.4385, isFree: true, onlineCount: 8, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'sh_04', name: '西岸滑板公园球场', address: '徐汇区龙腾大道四号船坞', lat: 31.1712, lng: 121.4621, isFree: true, onlineCount: 18, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'sh_05', name: '江湾体育场篮球公园', address: '杨浦区国和路346号', lat: 31.3078, lng: 121.5152, isFree: false, onlineCount: 32, courts: 4, surface: 'asphalt', lighting: false, heatLevel: 'hot', openHours: '08:00 - 20:00', tags: ['沥青地面', '付费'] },
  ],
  '北京': [
    { id: 'bj_01', name: '东单篮球场', address: '东城区崇文门内大街108号', lat: 39.9042, lng: 116.4174, isFree: false, onlineCount: 48, courts: 4, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '地标球场'] },
    { id: 'bj_02', name: '五棵松HI-PARK篮球公园', address: '海淀区复兴路69号华熙LIVE', lat: 39.9098, lng: 116.2731, isFree: false, onlineCount: 22, courts: 4, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'bj_03', name: '奥林匹克森林公园篮球场', address: '朝阳区科荟路奥森北园', lat: 40.0214, lng: 116.3932, isFree: true, onlineCount: 15, courts: 2, surface: 'rubber', lighting: false, heatLevel: 'warm', openHours: '08:00 - 20:00', tags: ['橡胶地面', '免费', '公园内'] },
    { id: 'bj_04', name: '朝阳公园篮球中心', address: '朝阳区朝阳公园南路1号', lat: 39.9321, lng: 116.4842, isFree: false, onlineCount: 8, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'bj_05', name: '和平里街区篮球场', address: '东城区和平里北街', lat: 39.9542, lng: 116.4312, isFree: false, onlineCount: 32, courts: 2, surface: 'asphalt', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['沥青地面', '付费', '夜场灯光'] },
  ],
  '广州': [
    { id: 'gz_01', name: '天河体育中心户外球场', address: '天河区天河路299号', lat: 23.1362, lng: 113.3254, isFree: false, onlineCount: 35, courts: 4, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'gz_02', name: '二沙岛体育公园篮球场', address: '越秀区二沙岛晴澜路', lat: 23.1121, lng: 113.3012, isFree: true, onlineCount: 12, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
    { id: 'gz_03', name: '海心沙亚运公园球场', address: '天河区临江大道', lat: 23.1142, lng: 113.3211, isFree: false, onlineCount: 4, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'gz_04', name: '永庆坊空中篮球场', address: '荔湾区恩宁路永庆坊内', lat: 23.1174, lng: 113.2385, isFree: false, onlineCount: 16, courts: 1, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '网红打卡'] },
    { id: 'gz_05', name: '燕子岗体育场篮球场', address: '海珠区江燕路251号', lat: 23.0854, lng: 113.2842, isFree: true, onlineCount: 18, courts: 3, surface: 'concrete', lighting: false, heatLevel: 'warm', openHours: '08:00 - 20:00', tags: ['水泥地面', '免费'] },
  ],
  '深圳': [
    { id: 'sz_01', name: '福田体育中心球场', address: '福田区福强路3007号', lat: 22.5215, lng: 114.0552, isFree: false, onlineCount: 26, courts: 3, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'sz_02', name: '春茧体育中心篮球场', address: '南山区滨海大道3001号', lat: 22.5284, lng: 113.9482, isFree: false, onlineCount: 40, courts: 4, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '亚运场馆'] },
    { id: 'sz_03', name: '罗湖体育馆户外球场', address: '罗湖区罗沙路经二路48号', lat: 22.5512, lng: 114.1451, isFree: true, onlineCount: 6, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
    { id: 'sz_04', name: '大运中心篮球公园', address: '龙岗区龙翔大道', lat: 22.6984, lng: 114.2152, isFree: true, onlineCount: 18, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'sz_05', name: '蛇口价值工厂网红球场', address: '南山区海湾路8号', lat: 22.4784, lng: 113.9052, isFree: false, onlineCount: 14, courts: 1, surface: 'asphalt', lighting: false, heatLevel: 'warm', openHours: '08:00 - 20:00', tags: ['沥青地面', '付费', '网红打卡'] },
  ],
  '成都': [
    { id: 'cd_01', name: '成都体育中心篮球场', address: '青羊区人民中路一段11号', lat: 30.6631, lng: 104.0674, isFree: false, onlineCount: 20, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'cd_02', name: '大源中央公园篮球场', address: '高新区天府二街', lat: 30.5512, lng: 104.0431, isFree: true, onlineCount: 40, courts: 4, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'cd_03', name: '东郊记忆运动公园球场', address: '成华区跳蹬河街道', lat: 30.6698, lng: 104.1251, isFree: false, onlineCount: 5, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['橡胶地面', '付费', '夜场灯光'] },
    { id: 'cd_04', name: '城东体育公园篮球馆', address: '成华区成洛大道', lat: 30.6514, lng: 104.1523, isFree: false, onlineCount: 14, courts: 2, surface: 'hardwood', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'cd_05', name: '凤凰山体育公园户外场', address: '金牛区北星大道一段', lat: 30.7712, lng: 104.0912, isFree: true, onlineCount: 18, courts: 3, surface: 'rubber', lighting: false, heatLevel: 'warm', openHours: '08:00 - 20:00', tags: ['塑胶地面', '免费'] },
  ],
  '杭州': [
    { id: 'hz_01', name: '黄龙体育中心篮球公园', address: '西湖区黄龙路1号', lat: 30.2654, lng: 120.1312, isFree: false, onlineCount: 32, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'hz_02', name: '钱江世纪城体育公园', address: '萧山区飞虹路', lat: 30.2312, lng: 120.2451, isFree: true, onlineCount: 15, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
    { id: 'hz_03', name: '阿里体育中心篮球馆', address: '江干区九睦路', lat: 30.3121, lng: 120.2814, isFree: false, onlineCount: 24, courts: 4, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'hz_04', name: '城北体育公园篮球场', address: '拱墅区白石路125号', lat: 30.3154, lng: 120.1741, isFree: true, onlineCount: 3, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'hz_05', name: '下沙大学城体育中心', address: '钱塘区学源街', lat: 30.3214, lng: 120.3652, isFree: true, onlineCount: 22, courts: 2, surface: 'asphalt', lighting: false, heatLevel: 'hot', openHours: '08:00 - 20:00', tags: ['沥青地面', '免费'] },
  ],
  '武汉': [
    { id: 'wh_01', name: '江滩公园球场(汉口)', address: '江岸区沿江大道江滩公园内', lat: 30.5912, lng: 114.3114, isFree: false, onlineCount: 38, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '江边风景'] },
    { id: 'wh_02', name: '洪山体育馆户外球场', address: '武昌区体育馆路1号', lat: 30.5484, lng: 114.3312, isFree: true, onlineCount: 14, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
    { id: 'wh_03', name: '光谷体育馆篮球公园', address: '洪山区珞瑜路1037号', lat: 30.5112, lng: 114.4123, isFree: false, onlineCount: 28, courts: 3, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'wh_04', name: '汉阳江滩篮球场', address: '汉阳区洗马长街', lat: 30.5521, lng: 114.2814, isFree: true, onlineCount: 5, courts: 2, surface: 'rubber', lighting: false, heatLevel: 'cool', openHours: '08:00 - 20:00', tags: ['塑胶地面', '免费'] },
    { id: 'wh_05', name: '武钢体育公园篮球场', address: '青山区和平大道1244号', lat: 30.6352, lng: 114.3912, isFree: false, onlineCount: 21, courts: 2, surface: 'asphalt', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['沥青地面', '付费', '夜场灯光'] },
  ],
  '南京': [
    { id: 'nj_01', name: '五台山体育中心球场', address: '鼓楼区五台山1-6号', lat: 32.0512, lng: 118.7741, isFree: false, onlineCount: 42, courts: 4, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'nj_02', name: '奥体中心户外篮球场', address: '建邺区江东中路222号', lat: 32.0124, lng: 118.7212, isFree: true, onlineCount: 16, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
    { id: 'nj_03', name: '玄武湖情侣园球场', address: '玄武区玄武巷1号', lat: 32.0741, lng: 118.8052, isFree: false, onlineCount: 25, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '湖边风景'] },
    { id: 'nj_04', name: '南湖体育公园篮球场', address: '建邺区南湖路', lat: 32.0254, lng: 118.7512, isFree: true, onlineCount: 4, courts: 2, surface: 'concrete', lighting: false, heatLevel: 'cool', openHours: '08:00 - 20:00', tags: ['水泥地面', '免费'] },
    { id: 'nj_05', name: '仙林大学城体育中心', address: '栖霞区文枢东路', lat: 32.1054, lng: 118.9214, isFree: true, onlineCount: 18, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
  ],
  '西安': [
    { id: 'xa_01', name: '陕西省体育场篮球公园', address: '碑林区长安北路14号', lat: 34.2312, lng: 108.9431, isFree: false, onlineCount: 30, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'xa_02', name: '大明宫遗址公园运动场', address: '新城区自强东路', lat: 34.2954, lng: 108.9612, isFree: true, onlineCount: 12, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光', '遗址公园'] },
    { id: 'xa_03', name: '曲江运动公园篮球馆', address: '雁塔区曲江池东路', lat: 34.1951, lng: 108.9814, isFree: false, onlineCount: 20, courts: 3, surface: 'hardwood', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'xa_04', name: '顺城巷城墙根球场', address: '碑林区顺城南路', lat: 34.2514, lng: 108.9412, isFree: true, onlineCount: 2, courts: 1, surface: 'concrete', lighting: false, heatLevel: 'cool', openHours: '08:00 - 20:00', tags: ['水泥地面', '免费', '历史街区'] },
    { id: 'xa_05', name: '高新运动公园篮球场', address: '雁塔区唐延路', lat: 34.2124, lng: 108.8891, isFree: true, onlineCount: 15, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
  ],
  '重庆': [
    { id: 'cq_01', name: '大田湾体育场篮球公园', address: '渝中区体育路22号', lat: 29.5541, lng: 106.5451, isFree: false, onlineCount: 36, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光'] },
    { id: 'cq_02', name: '江南体育中心户外球场', address: '南岸区烟雨路1号', lat: 29.5312, lng: 106.5812, isFree: true, onlineCount: 14, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
    { id: 'cq_03', name: '九龙滩空中篮球场', address: '九龙坡区九滨路', lat: 29.5121, lng: 106.5214, isFree: false, onlineCount: 22, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '网红打卡'] },
    { id: 'cq_04', name: '华熙文体中心篮球公园', address: '巴南区平江东路', lat: 29.3954, lng: 106.5412, isFree: false, onlineCount: 8, courts: 2, surface: 'hardwood', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['室内木地板', '付费', '夜场灯光'] },
    { id: 'cq_05', name: '北碚体育运动公园球场', address: '北碚区冯时行路', lat: 29.8324, lng: 106.4312, isFree: true, onlineCount: 11, courts: 2, surface: 'concrete', lighting: false, heatLevel: 'warm', openHours: '08:00 - 20:00', tags: ['水泥地面', '免费'] },
  ],

  '香港': [
    { id: 'hk_01', name: '维多利亚公园篮球场', address: '铜锣湾高士威道', lat: 22.2810, lng: 114.1887, isFree: true, onlineCount: 22, courts: 2, surface: 'asphalt', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['免费', '夜场灯光', '港岛核心'] },
    { id: 'hk_02', name: '麦花臣球场', address: '旺角洗衣街59号', lat: 22.3174, lng: 114.1703, isFree: false, onlineCount: 30, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '九龙旺区'] },
    { id: 'hk_03', name: '修顿游乐场篮球场', address: '湾仔轩尼诗道130号', lat: 22.2779, lng: 114.1735, isFree: true, onlineCount: 18, courts: 2, surface: 'asphalt', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['免费', '夜场灯光', '湾仔地标'] },
    { id: 'hk_04', name: '花墟公园篮球场', address: '旺角界限街', lat: 22.3251, lng: 114.1728, isFree: true, onlineCount: 12, courts: 1, surface: 'concrete', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['免费', '夜场灯光'] },
    { id: 'hk_05', name: '青衣东北公园篮球场', address: '青衣担杆山路10号', lat: 22.3586, lng: 114.1054, isFree: true, onlineCount: 8, courts: 2, surface: 'asphalt', lighting: false, heatLevel: 'cool', openHours: '07:00 - 22:00', tags: ['免费', '海滨风景', '新界西'] },
    { id: 'hk_06', name: '将军澳运动场篮球场', address: '将军澳宝康路109号', lat: 22.3124, lng: 114.2612, isFree: true, onlineCount: 6, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'cool', openHours: '07:00 - 23:00', tags: ['橡胶地面', '免费', '夜场灯光'] },
  ],

  '沈阳': [
    { id: 'sy_01', name: '沈阳奥林匹克体育中心篮球场', address: '浑南区浑南中路30号', lat: 41.7384, lng: 123.4561, isFree: false, onlineCount: 32, courts: 4, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '付费', '夜场灯光', '专业设施'] },
    { id: 'sy_02', name: '铁西体育公园篮球场', address: '铁西区重工北街66号', lat: 41.8023, lng: 123.3472, isFree: true, onlineCount: 20, courts: 3, surface: 'rubber', lighting: true, heatLevel: 'hot', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'sy_03', name: '五里河公园篮球场', address: '和平区五里河街', lat: 41.7698, lng: 123.4327, isFree: true, onlineCount: 14, courts: 2, surface: 'asphalt', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['免费', '夜场灯光', '河畔风景'] },
    { id: 'sy_04', name: '浑南市民公园球场', address: '浑南区世纪路15号', lat: 41.7253, lng: 123.4623, isFree: true, onlineCount: 10, courts: 2, surface: 'rubber', lighting: true, heatLevel: 'warm', openHours: '07:00 - 23:00', tags: ['塑胶地面', '免费', '夜场灯光'] },
    { id: 'sy_05', name: '北陵公园篮球场', address: '皇姑区泰山路12号', lat: 41.8402, lng: 123.4213, isFree: true, onlineCount: 7, courts: 1, surface: 'concrete', lighting: false, heatLevel: 'cool', openHours: '08:00 - 20:00', tags: ['免费', '公园内', '皇姑老城'] },
  ],
};