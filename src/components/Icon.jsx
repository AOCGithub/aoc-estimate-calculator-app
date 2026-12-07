import { Menu, X, Check, Lock, Sparkles, Receipt, Boxes, Handshake, Briefcase, Info,
  ChevronRight, ChevronDown, ArrowLeft, ArrowRight, Download, ChartNoAxesCombined, Layers, Clock,
  Headset, Users, Store, FileText, Megaphone, PenTool, Search, Mail, Circle, ShieldCheck, FileDown } from 'lucide-react';
const icons = {menu:Menu,close:X,check:Check,lock:Lock,sparkles:Sparkles,receipt:Receipt,finance:Receipt,
  boxes:Boxes,operations:Boxes,handshake:Handshake,briefcase:Briefcase,info:Info,chevron:ChevronRight,
  'chevron-down':ChevronDown,'arrow-left':ArrowLeft,'arrow-right':ArrowRight,download:Download,
  chart:ChartNoAxesCombined,layers:Layers,clock:Clock,support:Headset,people:Users,store:Store,
  content:FileText,ads:Megaphone,design:PenTool,search:Search,email:Mail,other:Circle,shield:ShieldCheck,'file-down':FileDown};
export function Icon({ name, className = '', ...props }) {
  const Component=icons[name] || Layers;
  return <Component className={`ui-icon ${className}`} size={20} strokeWidth={1.75} aria-hidden="true" {...props} />;
}
