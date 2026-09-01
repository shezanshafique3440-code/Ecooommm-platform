import {
  Affiliate, Bag, Chat, Files, Home, Layers, Lock, Orders, Refund, Search,
  Settings, Tag, Ticket, Traffic, Warehouse, Withdraw,
} from '../components/Icons';

/**
 * Sidebar structure, in the order the seller panel lists it. `children` renders
 * the collapsible sub-menu; `badge` reads a counter off the live badge map.
 */
const menu = [
  { label: 'Dashboard', to: '/', icon: Home, end: true },
  {
    label: 'Products',
    icon: Bag,
    children: [
      { label: 'Products', to: '/products' },
      { label: 'Product Reviews', to: '/products/reviews' },
    ],
  },
  { label: 'Product Storehouse', to: '/storehouse', icon: Warehouse },
  { label: 'Orders', to: '/orders', icon: Orders, badge: 'newOrders' },
  {
    label: 'Package',
    icon: Tag,
    children: [
      { label: 'Packages', to: '/packages' },
      { label: 'Purchase Packages', to: '/packages/purchases' },
    ],
  },
  {
    label: 'Traffic Packages',
    icon: Traffic,
    children: [
      { label: 'Traffic Packages', to: '/traffic' },
      { label: 'Purchase Traffic', to: '/traffic/purchases' },
    ],
  },
  { label: 'Affiliate System', to: '/affiliate', icon: Affiliate },
  { label: 'Money Withdraw', to: '/withdraw', icon: Withdraw },
  { label: 'Conversations', to: '/conversations', icon: Chat },
  { label: 'Shop Setting', to: '/shop-setting', icon: Settings },
  { label: 'Received Refund Request', to: '/refunds', icon: Refund },
  { label: 'Commission History', to: '/commissions', icon: Layers },
  { label: 'Product Queries', to: '/queries', icon: Search },
  { label: 'Support Ticket', to: '/tickets', icon: Ticket },
  { label: 'Uploaded Files', to: '/files', icon: Files },
  {
    label: 'Transaction Password',
    icon: Lock,
    children: [{ label: 'Update Password', to: '/transaction-password' }],
  },
];

export default menu;
