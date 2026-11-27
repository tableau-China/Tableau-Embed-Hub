/**
 * 聚水潭开放平台 API 清单（静态快照）
 *
 * 数据来源：https://openweb.jushuitan.com/doc?docId=113（聚水潭开放平台《API清单》）
 * 接口路径 / 名称 / 描述 / 参考 ERP 菜单均为官方中文原文，未做翻译或改写；
 * 「播种」分组官方只给了路径与名称，描述与 ERP 菜单为空。
 *
 * 这是**只读展示数据**，不参与任何请求：更新清单时重新对照官方文档改本文件即可。
 */

export const JUSHUITAN_DOC_URL = 'https://openweb.jushuitan.com/doc?docId=113'

export interface JushuitanApi {
  /** 接口路径（含 /open 前缀） */
  readonly path: string
  /** 接口名称 */
  readonly name: string
  /** 接口描述；官方未提供时为空串 */
  readonly description: string
  /** 参考 ERP 菜单；官方未提供时为空串 */
  readonly erpMenu: string
}

export interface JushuitanApiGroup {
  /** 稳定分组 id（用于筛选，不随名称变化） */
  readonly id: string
  /** 分组名称（官方章节名，去掉序号） */
  readonly name: string
  readonly apis: readonly JushuitanApi[]
}

export const JUSHUITAN_API_GROUPS: readonly JushuitanApiGroup[] = [
  {
    id: 'base',
    name: '基础信息',
    apis: [
      {
        path: '/open/shops/query',
        name: '店铺查询',
        description: '查询商家店铺信息',
        erpMenu: '店铺设置',
      },
      {
        path: '/open/logisticscompany/query',
        name: '物流公司查询',
        description: '查询物流公司设置模板信息',
        erpMenu: '物流(快递)公司及打印模版',
      },
      {
        path: '/open/wms/partner/query',
        name: '仓库查询',
        description: '查询仓储列表中的分仓信息',
        erpMenu: '我的分仓（第三方物流）',
      },
      {
        path: '/open/api/drp/inneropen/partner/supplier/querymychannel',
        name: '分销商列表查询',
        description: '查询我的分销商信息',
        erpMenu: '我的分销商',
      },
      {
        path: '/open/api/drp/inneropen/partner/channel/querymysupplier',
        name: '供销商列表查询',
        description: '查询我的供销商信息',
        erpMenu: '我的供销商',
      },
      {
        path: '/open/webapi/userapi/company/getcompanyusers',
        name: '商家用户信息',
        description: '查询商家用户信息',
        erpMenu: '用户及权限',
      },
    ],
  },
  {
    id: 'items',
    name: '商品',
    apis: [
      {
        path: '/open/jushuitan/itemsku/upload',
        name: '普通商品资料上传',
        description: '外部系统商品资料上传到ERP',
        erpMenu: '普通商品资料',
      },
      {
        path: '/open/sku/query',
        name: '普通商品资料查询（按sku）',
        description: '查询ERP普通商品资料信息',
        erpMenu: '普通商品资料',
      },
      {
        path: '/open/mall/item/query',
        name: '普通商品资料查询（按款）',
        description: '查询ERP普通商品资料信息',
        erpMenu: '普通商品资料',
      },
      {
        path: '/open/jushuitan/skumap/upload',
        name: '店铺商品资料上传',
        description: '外部系统店铺商品资料上传到ERP',
        erpMenu: '店铺商品资料/店铺商品管理',
      },
      {
        path: '/open/skumap/query',
        name: '店铺商品资料查询',
        description: '查询ERP的店铺商品资料信息',
        erpMenu: '店铺商品资料/店铺商品管理',
      },
      {
        path: '/open/item/combinesku/upload',
        name: '组合装商品资料上传',
        description: '外部系统组合装商品资料上传到ERP',
        erpMenu: '组合装商品及库存',
      },
      {
        path: '/open/combine/sku/query',
        name: '组合装商品资料查询',
        description: '查询ERP的组合装商品资料信息',
        erpMenu: '组合装商品及库存',
      },
      {
        path: '/open/webapi/itemapi/category/addorupdate',
        name: '商品类目上传/更新',
        description: '外部系统的商品类目信息上传到ERP',
        erpMenu: '商品类目管理',
      },
      {
        path: '/open/category/query',
        name: '商品类目查询',
        description: '查询ERP的商品类目信息',
        erpMenu: '商品类目管理',
      },
      {
        path: '/open/webapi/itemapi/bom/save',
        name: 'BOM信息上传',
        description: '外部系统的BOM信息上传到ERP',
        erpMenu: 'BOM维护',
      },
      {
        path: '/open/webapi/itemapi/bom/getskubompagelist',
        name: 'BOM信息查询',
        description: '查询ERP的商品BOM信息',
        erpMenu: 'BOM维护',
      },
      {
        path: '/open/jushuitan/itemsku/costprice/upload',
        name: '商品历史成本价上传',
        description: '外部系统上传商品历史成本价到ERP',
        erpMenu: '普通商品资料（查询历史成本价）',
      },
      {
        path: '/open/webapi/itemapi/skuhisvalues/getpagelist',
        name: '商品历史成本价查询',
        description: '查询ERP的商品历史成本价',
        erpMenu: '普通商品资料（查询历史成本价）',
      },
      {
        path: '/open/webapi/itemapi/suppliersku/save',
        name: '商品多供应商上传/更新',
        description: '外部系统的商品供应商信息传到ERP',
        erpMenu: '商品多供应商',
      },
      {
        path: '/open/webapi/itemapi/suppliersku/getsupplierskulist',
        name: '商品多供应商查询',
        description: '查询ERP商品多供应商信息',
        erpMenu: '商品多供应商',
      },
    ],
  },
  {
    id: 'orders',
    name: '订单',
    apis: [
      {
        path: '/open/jushuitan/orders/upload',
        name: '订单上传（自有商城）',
        description: '自有商城小程序订单上传到ERP',
        erpMenu: '订单',
      },
      {
        path: '/open/orders/single/query',
        name: '订单查询（商家自有商城、跨境线下）',
        description: '查询ERP的非淘系订单信息',
        erpMenu: '订单',
      },
      {
        path: '/open/jushuitan/orderbyoid/cancel',
        name: '订单取消',
        description: '取消ERP未发货的订单',
        erpMenu: '订单',
      },
      {
        path: '/open/jushuitan/drporder/split',
        name: '订单拆分',
        description: '拆分ERP的订单（一拆二）',
        erpMenu: '订单',
      },
      {
        path: '/open/orders/modifywms/upload',
        name: '订单指定发货仓',
        description: '指定ERP的订单发货仓库',
        erpMenu: '订单',
      },
      {
        path: '/open/webapi/orderapi/questionorder/questions',
        name: '订单转异常',
        description: '将未发货的订单转到异常状态',
        erpMenu: '订单',
      },
      {
        path: '/open/jushuitan/order/remark/upload',
        name: '修改卖家备注',
        description: '修改订单上的卖家备注信息',
        erpMenu: '订单',
      },
      {
        path: '/open/order/node/soid/set',
        name: '修改线下备注',
        description: '修改订单上的线下备注信息',
        erpMenu: '订单',
      },
      {
        path: '/open/jushuitan/order/label/upload',
        name: '修改订单标签',
        description: '新增或者删除订单上的标签信息',
        erpMenu: '订单',
      },
      {
        path: '/open/order/sent/upload',
        name: '订单发货',
        description: '更新订单的状态为已发货状态不扣减库存',
        erpMenu: '订单',
      },
    ],
  },
  {
    id: 'inventory',
    name: '库存',
    apis: [
      {
        path: '/open/inventory/query',
        name: '商品库存查询',
        description: '查询ERP的商品库存',
        erpMenu: '商品库存/商品库存（分仓）',
      },
      {
        path: '/open/webapi/wmsapi/pack/pagequerypackanditems',
        name: '箱及仓位库存查询',
        description: '查询ERP箱及仓位的库存',
        erpMenu: '箱及仓位库存',
      },
      {
        path: '/open/jushuitan/inventoryv2/upload',
        name: '新建盘点单',
        description: '创建库存盘点单据修改ERP商品库存',
        erpMenu: '库存盘点',
      },
      {
        path: '/open/inventory/count/query',
        name: '库存盘点查询',
        description: '查询ERP的库存盘点单据',
        erpMenu: '库存盘点',
      },
      {
        path: '/open/webapi/itemapi/iteminventory/batchupdatewmsvirtualqtys',
        name: '导入/更新虚拟库存',
        description: '更新商品的虚拟库存数',
        erpMenu: '商品库存',
      },
    ],
  },
  {
    id: 'aftersale',
    name: '售后',
    apis: [
      {
        path: '/open/aftersale/upload',
        name: '售后上传',
        description: '自有商城小程序的售后单上传到ERP',
        erpMenu: '售后(退货退款)',
      },
      {
        path: '/open/aftersale/noinfo/upload',
        name: '售后上传（无信息件）',
        description: '自有商城小程序的无信息件售后单上传到ERP',
        erpMenu: '售后(退货退款)',
      },
      {
        path: '/open/refund/single/query',
        name: '售后退货退款查询',
        description: '查询ERP的售后单信息',
        erpMenu: '售后(退货退款)',
      },
      {
        path: '/open/webapi/aftersaleapi/confirmgoods',
        name: '售后确认收到货物',
        description: '外部系统收货回写ERP的售后收获信息',
        erpMenu: '售后(退货退款)',
      },
      {
        path: '/open/aftersale/received/query',
        name: '实际收货查询',
        description: '查询ERP中售后单确认收货而产生的退仓单信息',
        erpMenu: '销售退仓',
      },
      {
        path: '/open/webapi/aftersaleapi/open/confirm',
        name: '售后单确认',
        description: '外部系统操作确认ERP的售后单状态',
        erpMenu: '售后(退货退款)',
      },
    ],
  },
  {
    id: 'purchase',
    name: '采购',
    apis: [
      {
        path: '/open/jushuitan/purchase/upload',
        name: '采购单上传',
        description: '外部系统将采购单信息上传到ERP',
        erpMenu: '采购单管理',
      },
      {
        path: '/open/purchase/query',
        name: '采购单查询',
        description: '外部系统查询ERP中的采购单信息',
        erpMenu: '采购单管理',
      },
      {
        path: '/open/supplier/upload',
        name: '供应商上传',
        description: '外部系统将供应商信息上传到ERP',
        erpMenu: '供应商信息',
      },
      {
        path: '/open/supplier/query',
        name: '供应商查询',
        description: '外部系统查询ERP中的供应商信息',
        erpMenu: '供应商信息',
      },
      {
        path: '/open/jushuitan/manufacture/upload',
        name: '加工单上传',
        description: '外部系统将加工单信息上传到ERP',
        erpMenu: '加工单管理',
      },
      {
        path: '/open/jushuitan/manufacture/query',
        name: '加工单查询',
        description: '外部系统查询ERP中的加工单信息',
        erpMenu: '加工单管理',
      },
      {
        path: '/open/jushuitan/purchaselabel/upload',
        name: '采购单加工单标签（新增/移除）',
        description: '外部系统修改ERP加工单采购单标签',
        erpMenu: '加工单管理/采购单管理',
      },
      {
        path: '/open/webapi/wmsapi/openpurchase/editpurchase',
        name: '修改采购单',
        description: '外部系统修改ERP采购单信息',
        erpMenu: '采购单管理',
      },
      {
        path: '/open/jushuitan/purchase/change/status',
        name: '变更采购单状态',
        description: '外部系统修改ERP采购单状态',
        erpMenu: '采购单管理',
      },
      {
        path: '/open/webapi/wmsapi/purchase/cancel',
        name: '采购单/加工单/预约入库单作废',
        description: '外部系统作废ERP的采购单加工单预约入库单',
        erpMenu: '采购单管理/加工单管理/预约入库',
      },
      {
        path: '/open/jushuitan/appointmentin/upload',
        name: '预约入库上传',
        description: '外部系统创建预约入库单到ERP',
        erpMenu: '预约入库',
      },
      {
        path: '/open/jushuitan/purchasebooking/query',
        name: '预约入库查询',
        description: '外部系统查询ERP中的预约入库单',
        erpMenu: '预约入库',
      },
    ],
  },
  {
    id: 'inbound',
    name: '入库',
    apis: [
      {
        path: '/open/webapi/wmsapi/purchasein/createbatch',
        name: '采购入库上传',
        description: '外部系统创建采购入库单到ERP中',
        erpMenu: '采购入库',
      },
      {
        path: '/open/webapi/wmsapi/purchasein/purchaseinquery',
        name: '采购入库查询',
        description: '外部系统查询ERP中的采购入库单',
        erpMenu: '采购入库',
      },
      {
        path: '/open/webapi/wmsapi/skusn/batchadd/simple',
        name: '批量录入唯一码',
        description: '外部系统将唯一码信息写入ERP',
        erpMenu: '跟踪信息-唯一码',
      },
      {
        path: '/open/webapi/wmsapi/packsn/batchadd',
        name: '批量录入箱唯一码',
        description: '外部系统将箱唯一码信息写入ERP',
        erpMenu: '跟踪信息-唯一码',
      },
    ],
  },
  {
    id: 'outbound',
    name: '出库',
    apis: [
      {
        path: '/open/orders/out/simple/query',
        name: '销售出库查询',
        description: '外部系统查询ERP中的销售出库单',
        erpMenu: '销售出库单',
      },
      {
        path: '/open/orders/wms/sent/upload',
        name: '出库发货',
        description: '外部系统发货回写发货信息到ERP',
        erpMenu: '销售出库单',
      },
      {
        path: '/open/webapi/wmsapi/purchaseout/createbatch',
        name: '采购退货上传',
        description: '外部系统创建采购退货单到ERP中',
        erpMenu: '采购退货',
      },
      {
        path: '/open/purchaseout/query',
        name: '采购退货查询',
        description: '外部系统查询ERP中的采购退货单',
        erpMenu: '采购退货',
      },
      {
        path: '/open/jushuitan/purchaseout/cancel',
        name: '采购退货取消',
        description: '外部系统取消退货单回写到ERP',
        erpMenu: '采购退货',
      },
    ],
  },
  {
    id: 'other-inout',
    name: '其它出入库',
    apis: [
      {
        path: '/open/jushuitan/otherinout/upload',
        name: '其它出入库上传',
        description: '外部系统创建其它出入单到ERP中',
        erpMenu: '其它出入库（非订单）',
      },
      {
        path: '/open/other/inout/query',
        name: '其它出入库查询',
        description: '外部系统查询ERP中的其它出入库单',
        erpMenu: '其它出入库（非订单）',
      },
      {
        path: '/open/jushuitan/otherinout/cancel',
        name: '其它出入库取消',
        description: '外部系统取消其它出入库单回写到ERP',
        erpMenu: '其它出入库（非订单）',
      },
    ],
  },
  {
    id: 'allocate',
    name: '调拨',
    apis: [
      {
        path: '/open/allocate/kc/upload',
        name: '库存调拨上传（跨仓调拨）',
        description: '外部系统创建调拨单到ERP中，对应ERP的跨仓调拨业务',
        erpMenu: '库存调拨',
      },
      {
        path: '/open/jushuitan/allocate/in/upload',
        name: '库存调拨上传（仓内调拨）',
        description: '外部系统创建调拨单到ERP中，对应ERP的仓内调拨业务',
        erpMenu: '库存调拨',
      },
      {
        path: '/open/allocate/query',
        name: '调拨单查询',
        description: '外部系统查询ERP中的库存调拨单（包含仓内和跨仓的单据）',
        erpMenu: '库存调拨',
      },
      {
        path: '/open/jushuitan/allocate/confirm',
        name: '调拨单确认',
        description: '外部系统确认调拨单据回传到ERP',
        erpMenu: '库存调拨',
      },
      {
        path: '/open/jushuitan/allocate/cancel/v2',
        name: '调拨单取消',
        description: '外部系统取消调拨单回传到ERP',
        erpMenu: '库存调拨',
      },
      {
        path: '/open/jushuitan/diffallocate/create',
        name: '调拨差异单上传',
        description: '外部系统上传调拨差异单到ERP中',
        erpMenu: '库存调拨',
      },
    ],
  },
  {
    id: 'cloud-warehouse',
    name: '运营云仓',
    apis: [
      {
        path: '/open/webapi/itemapi/lockwarehouse/getwarehouselist',
        name: '查询虚拟仓列表',
        description: '查询ERP中创建的虚拟仓信息',
        erpMenu: '运营云仓管理',
      },
      {
        path: '/open/webapi/itemapi/iteminventory/getvirtualstock',
        name: '查询虚拟仓库存',
        description: '查询ERP中虚拟仓的商品库存信息',
        erpMenu: '运营云仓中心',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/lwhallocationcreate',
        name: '创建虚拟仓调拨单',
        description: '外部系统创建虚拟仓库存调拨到ERP中',
        erpMenu: '商品库存（运营云仓）-库存操作-新增调拨',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/getlwhallocationlist',
        name: '查询虚拟仓调拨单',
        description: '查询ERP中的虚拟仓调拨单据',
        erpMenu: '商品库存（运营云仓）-库存操作',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/lwhoperationcreate',
        name: '创建虚拟仓分配/归还单据',
        description: '外部系统创建虚拟仓分配归还单据到ERP中',
        erpMenu: '商品库存（运营云仓）-库存操作-新增入库/新增退货',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/getlwhoperationlist',
        name: '查询虚拟仓分配归还单据',
        description: '查询ERP中的分配归还单据',
        erpMenu: '商品库存（运营云仓）-库存操作',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/lockpurchase/createorupdatepurchase',
        name: '创建/更新虚拟仓采购申请单',
        description: '外部系统创建或者更改虚拟仓的采购申请单到ERP中',
        erpMenu: '商品库存（运营云仓）-库存操作-采购申请',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/lockpurchase/getpagelockpurchases',
        name: '查询虚拟仓采购申请单',
        description: '查询ERP中的虚拟仓采购申请单',
        erpMenu: '商品库存（运营云仓）-库存操作',
      },
      {
        path: '/open/webapi/itemapi/lockwarehouse/lockpurchase/verifylockpurchases',
        name: '提交审核/审核/打回采购申请单',
        description: '外部系统对ERP中的采购申请单进行提交审核、审核、打回的操作',
        erpMenu: '商品库存（运营云仓）-库存操作-采购申请',
      },
    ],
  },
  {
    id: 'seeding',
    name: '播种',
    apis: [
      {
        path: '/open/jushuitan/wave/get',
        name: '获取播种批次信息',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/webapi/wmsapi/wave/bindbinidcarryid',
        name: '绑定播种车',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/jushuitan/seed/callback',
        name: '播种回传（出库）',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/jushuitan/seed/return',
        name: '播种回传（不出库）',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/webapi/wmsapi/wave/unbindinoutbycarryid',
        name: '根据播种车号解绑出库单',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/jushuitan/binid/carryid/bind',
        name: '绑定播种柜号和播种车',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/webapi/wmsapi/wave/unbindwavecarryid',
        name: '解绑批次拣货车/播种车',
        description: '',
        erpMenu: '',
      },
      {
        path: '/open/jushuitan/carryid/check',
        name: '校验播种车的状态是否可用',
        description: '',
        erpMenu: '',
      },
    ],
  },
]

/** 接口总数（页面统计与筛选计数共用，避免两处各写一个数字） */
export const JUSHUITAN_API_COUNT = JUSHUITAN_API_GROUPS.reduce(
  (sum, group) => sum + group.apis.length,
  0,
)

/** 业务域数量 */
export const JUSHUITAN_GROUP_COUNT = JUSHUITAN_API_GROUPS.length
