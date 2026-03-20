'use client';

import Image from 'next/image';
import { useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { MENU_CATEGORIES, menuItemsSeed } from '@/lib/menu/data';
import { PIZZA_ITEMS, COFFEE_ITEMS, CHINESE_ITEMS } from '@/lib/menu-data';
import { Printer, Pause, Play, Trash2, Search, UtensilsCrossed, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { OrderBell } from '@/components/admin/order-bell';
import { cn } from '@/lib/utils';
import type { FoodCategory } from '@/lib/types';

// ── Types ─────────────────────────────────────────────────────────────────────
type PizzaSize = 'Regular' | 'Medium' | 'Large';
type DialogState = { open: boolean; itemId?: string };

interface CartLine {
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  imageUrl?: string;
  note?: string;
}

interface TableCart {
  lines: CartLine[];
  paused: boolean;
}

const TABLES = [1,2,3,4,5,6,7,8];
const TABLE_NAMES: Record<number,string> = {
  1: 'Window 1', 2: 'Window 2', 3: 'Sofa',
  4: 'Center 1', 5: 'Center 2',
  6: 'Wall 1', 7: 'Wall 2', 8: 'Wall 3',
};

function emptyCart(): TableCart { return { lines: [], paused: false }; }

// ── Pizza Dialog ──────────────────────────────────────────────────────────────
function PizzaDialog({ state, onOpenChange, onAdd }: {
  state: DialogState;
  onOpenChange: (o: boolean) => void;
  onAdd: (line: CartLine) => void;
}) {
  const item = state.itemId ? menuItemsSeed.find(m => m.id === state.itemId) : undefined;
  const def  = state.itemId ? PIZZA_ITEMS.find(p => p.id === state.itemId) : undefined;
  const [size, setSize] = useState<PizzaSize>('Regular');
  const [qty, setQty] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [toppings, setToppings] = useState<string[]>([]);

  if (!item || !def) return null;

  const toppingOptions: Record<PizzaSize,{id:string;label:string;extra:number}[]> = {
    Regular: [{id:'black-olives',label:'Black Olives',extra:30},{id:'onion',label:'Onion',extra:30},{id:'extra-cheese',label:'Extra Cheese',extra:30}],
    Medium:  [{id:'capsicum',label:'Capsicum',extra:50},{id:'paneer',label:'Paneer',extra:50},{id:'extra-cheese',label:'Extra Cheese',extra:50}],
    Large:   [{id:'mushroom',label:'Mushroom',extra:70},{id:'golden-corn',label:'Golden Corn',extra:70},{id:'fresh-tomato',label:'Fresh Tomato',extra:70},{id:'jalapeno',label:'Jalapeno',extra:70},{id:'extra-cheese',label:'Extra Cheese',extra:70}],
  };
  const opts = toppingOptions[size];
  const basePrice = def.prices[size];
  const toppingsTotal = qty * toppings.reduce((s,id) => { const o = opts.find(o=>o.id===id); return s+(o?.extra??0); },0);
  const lineTotal = qty * basePrice + toppingsTotal;

  function handleAdd() {
    const toppingStr = toppings.map(id => opts.find(o=>o.id===id)?.label).filter(Boolean).join(', ');
      const label = `${item!.name} (${size}${toppingStr ? ` + ${toppingStr}` : ''})`;
      onAdd({ itemId: item!.id + '-' + size + '-' + Date.now(), name: label, unitPrice: lineTotal/qty, qty, imageUrl: item!.imageUrl, note: instructions });
    onOpenChange(false);
    setSize('Regular'); setQty(1); setToppings([]); setInstructions('');
  }

  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-luxury-dark text-luxury-light">
        <DialogHeader><DialogTitle>{item.name}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex gap-2">
            {(['Regular','Medium','Large'] as PizzaSize[]).map(s=>(
              <button key={s} type="button" onClick={()=>{setSize(s);setToppings([]);}}
                className={cn('flex-1 rounded-xl border px-3 py-2 text-xs',size===s?'border-luxury-gold bg-luxury-gray/60 text-luxury-gold':'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light')}>
                <div className="font-medium">{s}</div>
                <div className="text-[11px] opacity-70">₹{def.prices[s]}</div>
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold opacity-80">Extra toppings (+₹{opts[0].extra} each)</div>
            {opts.map(opt=>(
              <button key={opt.id} type="button" onClick={()=>setToppings(p=>p.includes(opt.id)?p.filter(t=>t!==opt.id):[...p,opt.id])}
                className={cn('flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs',toppings.includes(opt.id)?'border-luxury-gold bg-luxury-gray/60':'border-luxury-gray-light bg-luxury-gray/30')}>
                <span>{opt.label}</span><span className="text-luxury-gold">+₹{opt.extra}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs opacity-75">Qty</span>
            <Button variant="outline" className="h-8 w-8 border-luxury-gray-light" onClick={()=>setQty(q=>Math.max(1,q-1))}>−</Button>
            <span className="w-8 text-center">{qty}</span>
            <Button variant="outline" className="h-8 w-8 border-luxury-gray-light" onClick={()=>setQty(q=>Math.min(10,q+1))}>+</Button>
          </div>
          <Textarea rows={2} placeholder="Special instructions..." value={instructions} onChange={e=>setInstructions(e.target.value)}
            className="border-luxury-gray-light bg-luxury-dark/40 text-xs text-luxury-light"/>
          <div className="flex items-center justify-between">
            <span className="text-xs opacity-70">Total</span>
            <span className="text-lg font-semibold text-luxury-gold">₹{lineTotal}</span>
          </div>
          <Button className="w-full bg-luxury-gold text-black hover:bg-luxury-gold-light" onClick={handleAdd}>
            Add · ₹{lineTotal}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Coffee Dialog ─────────────────────────────────────────────────────────────
function CoffeeDialog({ state, onOpenChange, onAdd }: {
  state: DialogState; onOpenChange:(o:boolean)=>void; onAdd:(l:CartLine)=>void;
}) {
  const item = state.itemId ? menuItemsSeed.find(m=>m.id===state.itemId) : undefined;
  const def  = state.itemId ? COFFEE_ITEMS.find(c=>c.id===state.itemId) : undefined;
  const [variant, setVariant] = useState<'hot'|'cold'>('hot');
  if (!item||!def) return null;
  const price = variant==='hot' ? def.hotPrice : def.coldPrice;
  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-luxury-dark text-luxury-light">
        <DialogHeader><DialogTitle>{item.name}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex gap-2">
            {(['hot','cold'] as const).map(v=>(
              <button key={v} type="button" onClick={()=>setVariant(v)}
                className={cn('flex-1 rounded-xl border px-3 py-2 text-xs uppercase',variant===v?'border-luxury-gold bg-luxury-gray/60 text-luxury-gold':'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light')}>
                {v==='hot'?'☕ Hot':'🧊 Cold'}
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <span className="text-xs opacity-70">Price</span>
            <span className="text-lg font-semibold text-luxury-gold">₹{price}</span>
          </div>
          <Button className="w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
            onClick={()=>{onAdd({itemId:item.id+'-'+variant+'-'+Date.now(),name:`${item.name} (${variant==='hot'?'Hot':'Cold'})`,unitPrice:price,qty:1,imageUrl:item.imageUrl});onOpenChange(false);}}>
            Add · ₹{price}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Chinese Dialog ────────────────────────────────────────────────────────────
function ChineseDialog({ state, onOpenChange, onAdd }: {
  state: DialogState; onOpenChange:(o:boolean)=>void; onAdd:(l:CartLine)=>void;
}) {
  const item = state.itemId ? menuItemsSeed.find(m=>m.id===state.itemId) : undefined;
  const def  = state.itemId ? CHINESE_ITEMS.find(c=>c.id===state.itemId) : undefined;
  const [portion, setPortion] = useState<'half'|'full'>('full');
  if (!item||!def) return null;
  const showHalf = def.hasHalf && typeof def.halfPrice==='number';
  const price = portion==='half'&&showHalf&&def.halfPrice ? def.halfPrice : def.fullPrice;
  return (
    <Dialog open={state.open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-luxury-dark text-luxury-light">
        <DialogHeader><DialogTitle>{item.name}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <div className="flex gap-2">
            {showHalf&&<button type="button" onClick={()=>setPortion('half')}
              className={cn('flex-1 rounded-xl border px-3 py-2 text-xs uppercase',portion==='half'?'border-luxury-gold bg-luxury-gray/60 text-luxury-gold':'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light')}>
              Half · ₹{def.halfPrice}</button>}
            <button type="button" onClick={()=>setPortion('full')}
              className={cn('flex-1 rounded-xl border px-3 py-2 text-xs uppercase',(!showHalf||portion==='full')?'border-luxury-gold bg-luxury-gray/60 text-luxury-gold':'border-luxury-gray-light bg-luxury-gray/30 text-luxury-light')}>
              Full · ₹{def.fullPrice}</button>
          </div>
          <div className="flex justify-between">
            <span className="text-xs opacity-70">Price</span>
            <span className="text-lg font-semibold text-luxury-gold">₹{price}</span>
          </div>
          <Button className="w-full bg-luxury-gold text-black hover:bg-luxury-gold-light"
            onClick={()=>{onAdd({itemId:item.id+'-'+portion+'-'+Date.now(),name:`${item.name} (${portion==='half'?'Half':'Full'})`,unitPrice:price,qty:1,imageUrl:item.imageUrl});onOpenChange(false);}}>
            Add · ₹{price}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Print Receipt ─────────────────────────────────────────────────────────────
function printBill(tableNum: number, lines: CartLine[]) {
  const total = lines.reduce((s,l)=>s+l.unitPrice*l.qty,0);
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
  const timeStr = now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
  const billNo = 'BC-' + String(Date.now()).slice(-6);

  const win = window.open('','_blank','width=400,height=600');
  if (!win) return;
  win.document.write(`
    <html><head><title>Bill - Table ${tableNum}</title>
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family: 'Courier New', monospace; font-size: 13px; padding: 20px; background: white; color: black; width: 300px; }
      .center { text-align: center; }
      .bold { font-weight: bold; }
      .line { border-top: 1px dashed #000; margin: 8px 0; }
      .row { display: flex; justify-content: space-between; margin: 4px 0; }
      .total { font-size: 16px; font-weight: bold; }
      h2 { font-size: 18px; }
      @media print { body { width: 100%; } }
    </style></head>
    <body>
      <div class="center">
        <h2>🌸 BLOSSOM CAFE</h2>
        <div>Valmiky Chowk, Paonta Sahib, HP</div>
        <div>+91 8894254818</div>
        <div>100% Pure Vegetarian</div>
      </div>
      <div class="line"></div>
      <div class="row"><span class="bold">Bill No:</span><span>${billNo}</span></div>
      <div class="row"><span class="bold">Table:</span><span>${tableNum} - ${TABLE_NAMES[tableNum]}</span></div>
      <div class="row"><span class="bold">Date:</span><span>${dateStr}</span></div>
      <div class="row"><span class="bold">Time:</span><span>${timeStr}</span></div>
      <div class="line"></div>
      <div class="row bold"><span>Item</span><span>Amt</span></div>
      <div class="line"></div>
      ${lines.map(l=>`
        <div class="row">
          <span style="max-width:200px">${l.qty}x ${l.name}</span>
          <span>₹${(l.unitPrice*l.qty).toFixed(0)}</span>
        </div>
        ${l.note ? `<div style="font-size:11px;opacity:0.6;padding-left:12px">Note: ${l.note}</div>` : ''}
      `).join('')}
      <div class="line"></div>
      <div class="row total"><span>TOTAL</span><span>₹${total.toFixed(0)}</span></div>
      <div class="line"></div>
      <div class="center" style="margin-top:12px">
        <div>Thank you for dining with us! 🌸</div>
        <div style="font-size:11px;margin-top:4px">Please visit again</div>
      </div>
    </body></html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

// ── Main Kitchen Mode ─────────────────────────────────────────────────────────
export function KitchenMode({ pollMs }: { pollMs: number }) {
  const [activeTable, setActiveTable] = useState(1);
  const [carts, setCarts] = useState<Record<number,TableCart>>(() =>
    Object.fromEntries(TABLES.map(t=>[t, emptyCart()]))
  );
  const [category, setCategory] = useState<FoodCategory|'All'>('All');
  const [query, setQuery] = useState('');
  const [pizzaDialog, setPizzaDialog] = useState<DialogState>({open:false});
  const [coffeeDialog, setCoffeeDialog] = useState<DialogState>({open:false});
  const [chineseDialog, setChineseDialog] = useState<DialogState>({open:false});

  const cart = carts[activeTable];
  const subtotal = cart.lines.reduce((s,l)=>s+l.unitPrice*l.qty,0);
  const totalItems = cart.lines.reduce((s,l)=>s+l.qty,0);

  const items = useMemo(()=>{
    const q = query.trim().toLowerCase();
    return menuItemsSeed
      .filter(m=>m.available)
      .filter(m=>category==='All'?true:m.category===category)
      .filter(m=>q?m.name.toLowerCase().includes(q):true);
  },[category,query]);

  function addToCart(line: CartLine) {
    setCarts(prev=>{
      const cart = prev[activeTable];
      const existing = cart.lines.find(l=>l.itemId===line.itemId);
      let newLines;
      if (existing) {
        newLines = cart.lines.map(l=>l.itemId===line.itemId?{...l,qty:l.qty+line.qty}:l);
      } else {
        newLines = [...cart.lines, line];
      }
      return {...prev,[activeTable]:{...cart,lines:newLines}};
    });
  }

  function addSimpleItem(item: typeof menuItemsSeed[0]) {
    const existing = cart.lines.find(l=>l.itemId===item.id);
    if (existing) {
      setCarts(prev=>({...prev,[activeTable]:{...prev[activeTable],lines:prev[activeTable].lines.map(l=>l.itemId===item.id?{...l,qty:l.qty+1}:l)}}));
    } else {
      addToCart({itemId:item.id,name:item.name,unitPrice:item.price,qty:1,imageUrl:item.imageUrl});
    }
  }

  function removeFromCart(itemId: string) {
    setCarts(prev=>({...prev,[activeTable]:{...prev[activeTable],lines:prev[activeTable].lines.filter(l=>l.itemId!==itemId)}}));
  }

  function updateQty(itemId: string, delta: number) {
    setCarts(prev=>{
      const newLines = prev[activeTable].lines
        .map(l=>l.itemId===itemId?{...l,qty:Math.max(0,l.qty+delta)}:l)
        .filter(l=>l.qty>0);
      return {...prev,[activeTable]:{...prev[activeTable],lines:newLines}};
    });
  }

  function togglePause() {
    setCarts(prev=>({...prev,[activeTable]:{...prev[activeTable],paused:!prev[activeTable].paused}}));
  }

  function clearCart() {
    setCarts(prev=>({...prev,[activeTable]:emptyCart()}));
  }

  function handleAddButton(item: typeof menuItemsSeed[0]) {
    if (item.category==='Pizza') { setPizzaDialog({open:true,itemId:item.id}); }
    else if (item.category==='Coffee') { setCoffeeDialog({open:true,itemId:item.id}); }
    else if (item.category==='Chinese') { setChineseDialog({open:true,itemId:item.id}); }
    else { addSimpleItem(item); }
  }

  return (
    <div className="min-h-screen bg-luxury-dark text-luxury-light">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-luxury-gray-light bg-luxury-dark/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="flex h-8 w-8 items-center justify-center rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light/70 hover:border-luxury-gold hover:text-luxury-gold transition-colors">
              <ArrowLeft className="h-4 w-4"/>
            </Link>
            <UtensilsCrossed className="h-5 w-5 text-luxury-gold"/>
            <span className="font-semibold text-luxury-gold">Kitchen Mode</span>
            <span className="text-xs text-luxury-light/40 hidden sm:inline">· Blossom Cafe</span>
          </div>
          <div className="flex items-center gap-3">
            <OrderBell onNewOrder={() => {}} />
            <span className="text-xs text-luxury-light/50">
              {new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}
            </span>
          </div>
        </div>

        {/* Table tabs */}
        <div className="mx-auto mt-3 max-w-7xl">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {TABLES.map(t=>{
              const tc = carts[t];
              const hasItems = tc.lines.length>0;
              return (
                <button key={t} onClick={()=>setActiveTable(t)}
                  className={cn(
                    'relative flex shrink-0 flex-col items-center rounded-xl border px-4 py-2 text-xs font-medium transition-all',
                    activeTable===t
                      ? 'border-luxury-gold bg-luxury-gold text-black'
                      : hasItems
                      ? tc.paused
                        ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                        : 'border-emerald-400/50 bg-emerald-400/10 text-emerald-400'
                      : 'border-luxury-gray-light bg-luxury-dark/30 text-luxury-light/60 hover:border-luxury-gold/50'
                  )}>
                  <span className="font-bold">T{t}</span>
                  <span className="text-[10px] opacity-70">{TABLE_NAMES[t]}</span>
                  {hasItems && (
                    <span className={cn(
                      'absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold',
                      activeTable===t ? 'bg-black text-luxury-gold' : 'bg-luxury-gold text-black'
                    )}>
                      {tc.lines.reduce((s,l)=>s+l.qty,0)}
                    </span>
                  )}
                  {tc.paused && <span className="absolute -left-1 -top-1 text-[10px]">⏸</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">

          {/* Menu side */}
          <div>
            {/* Search + filter */}
            <div className="grid gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-luxury-light/40"/>
                <Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search dishes..."
                  className="min-h-touch border-luxury-gray-light bg-luxury-dark/40 pl-9 text-luxury-light placeholder:text-luxury-light/40"/>
              </div>
              <Tabs value={category} onValueChange={v=>setCategory(v as any)}>
                <TabsList className="h-auto w-full flex-wrap justify-start gap-1.5 bg-transparent p-0">
                  <TabsTrigger value="All"
                    className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50">
                    All
                  </TabsTrigger>
                  {MENU_CATEGORIES.map(c=>(
                    <TabsTrigger key={c} value={c}
                      className="min-h-touch rounded-xl border border-luxury-gray-light bg-luxury-dark/30 text-luxury-light data-[state=active]:border-luxury-gold data-[state=active]:bg-luxury-gray/50">
                      {c}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            {/* Item grid */}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {items.map(item=>(
                <Card key={item.id}
                  className="overflow-hidden border border-luxury-gray-light bg-luxury-gray/40 transition-colors hover:border-luxury-gold">
                  <div className="flex">
                    <div className="relative h-24 w-24 shrink-0">
                      {item.imageUrl
                        ? <Image src={item.imageUrl} alt={item.name} fill className="object-cover"/>
                        : <div className="flex h-full w-full items-center justify-center bg-black/20 text-2xl">🍽️</div>
                      }
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-emerald-400">●</span>
                            <span className="truncate text-sm font-semibold">{item.name}</span>
                          </div>
                          <div className="mt-0.5 text-xs text-luxury-light/50">{item.category}</div>
                        </div>
                        <div className="shrink-0 text-sm font-bold text-luxury-gold">₹{item.price}</div>
                      </div>
                      {item.badge==='NEW' && (
                        <span className="mt-1 w-fit rounded-full bg-luxury-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase text-luxury-gold">NEW</span>
                      )}
                      <Button onClick={()=>handleAddButton(item)}
                        className="mt-2 min-h-touch bg-luxury-gold text-black hover:bg-luxury-gold-light">
                        + Add
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Cart side */}
          <div className="lg:sticky lg:top-36 lg:h-[calc(100vh-10rem)] lg:overflow-auto">
            <Card className={cn(
              'border p-4',
              cart.paused
                ? 'border-amber-400/50 bg-amber-400/5'
                : 'border-luxury-gray-light bg-luxury-gray/40'
            )}>
              {/* Cart header */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-luxury-gold">
                    Table {activeTable} — {TABLE_NAMES[activeTable]}
                  </div>
                  <div className="text-xs text-luxury-light/50">
                    {totalItems} items · ₹{subtotal.toFixed(0)}
                    {cart.paused && <span className="ml-2 font-semibold text-amber-400">⏸ PAUSED</span>}
                  </div>
                </div>
                {cart.lines.length>0 && (
                  <Button variant="outline" onClick={clearCart}
                    className="h-8 border-red-500/30 bg-red-500/10 px-2 text-xs text-red-400 hover:border-red-500">
                    <Trash2 className="h-3 w-3"/>
                  </Button>
                )}
              </div>

              <Separator className="my-3 bg-luxury-gray-light"/>

              {/* Cart items */}
              <div className="space-y-2">
                {cart.lines.length===0 ? (
                  <div className="rounded-xl border border-luxury-gray-light bg-luxury-dark/20 p-4 text-center text-sm text-luxury-light/40">
                    No items added yet.<br/>Select from the menu.
                  </div>
                ) : (
                  cart.lines.map(line=>(
                    <div key={line.itemId}
                      className="flex items-center gap-2 rounded-xl border border-luxury-gray-light bg-luxury-dark/20 px-3 py-2">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-black/20">
                        {line.imageUrl && <Image src={line.imageUrl} alt={line.name} fill className="object-cover"/>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-medium">{line.name}</div>
                        <div className="text-xs text-luxury-gold">₹{(line.unitPrice*line.qty).toFixed(0)}</div>
                        {line.note && <div className="text-[10px] text-luxury-light/40 truncate">📝 {line.note}</div>}
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={()=>updateQty(line.itemId,-1)}
                          className="flex h-6 w-6 items-center justify-center rounded-lg border border-luxury-gray-light bg-luxury-dark/40 text-xs hover:border-luxury-gold">−</button>
                        <span className="w-6 text-center text-xs font-semibold">{line.qty}</span>
                        <button onClick={()=>updateQty(line.itemId,1)}
                          className="flex h-6 w-6 items-center justify-center rounded-lg border border-luxury-gray-light bg-luxury-dark/40 text-xs hover:border-luxury-gold">+</button>
                        <button onClick={()=>removeFromCart(line.itemId)}
                          className="ml-1 flex h-6 w-6 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:border-red-500">×</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Total */}
              {cart.lines.length>0 && (
                <>
                  <Separator className="my-3 bg-luxury-gray-light"/>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-luxury-light/70">Total</span>
                    <span className="text-xl font-bold text-luxury-gold">₹{subtotal.toFixed(0)}</span>
                  </div>

                  {/* Action buttons */}
                  <div className="mt-3 grid gap-2">
                    <Button
                      onClick={()=>printBill(activeTable, cart.lines)}
                      className="min-h-touch w-full bg-luxury-gold text-black hover:bg-luxury-gold-light">
                      <Printer className="mr-2 h-4 w-4"/>
                      Print Bill · ₹{subtotal.toFixed(0)}
                    </Button>
                    <Button
                      onClick={togglePause}
                      variant="outline"
                      className={cn(
                        'min-h-touch w-full',
                        cart.paused
                          ? 'border-emerald-400/50 bg-emerald-400/10 text-emerald-400 hover:border-emerald-400'
                          : 'border-amber-400/50 bg-amber-400/10 text-amber-400 hover:border-amber-400'
                      )}>
                      {cart.paused
                        ? <><Play className="mr-2 h-4 w-4"/> Resume Table {activeTable}</>
                        : <><Pause className="mr-2 h-4 w-4"/> Pause Table {activeTable}</>
                      }
                    </Button>
                  </div>

                  <div className="mt-2 text-center text-xs text-luxury-light/30">
                    Pausing saves this order while you manage another table
                  </div>
                </>
              )}
            </Card>

            {/* All tables summary */}
            <Card className="mt-3 border border-luxury-gray-light bg-luxury-gray/40 p-3">
              <div className="mb-2 text-xs font-semibold text-luxury-light/60 uppercase tracking-wider">All Tables</div>
              <div className="grid grid-cols-4 gap-1.5">
                {TABLES.map(t=>{
                  const tc = carts[t];
                  const count = tc.lines.reduce((s,l)=>s+l.qty,0);
                  return (
                    <button key={t} onClick={()=>setActiveTable(t)}
                      className={cn(
                        'flex flex-col items-center rounded-lg border p-2 text-xs transition-all',
                        activeTable===t
                          ? 'border-luxury-gold bg-luxury-gold/10 text-luxury-gold'
                          : count>0
                          ? tc.paused
                            ? 'border-amber-400/30 bg-amber-400/5 text-amber-400'
                            : 'border-emerald-400/30 bg-emerald-400/5 text-emerald-400'
                          : 'border-luxury-gray-light/50 bg-luxury-dark/20 text-luxury-light/40'
                      )}>
                      <span className="font-bold">T{t}</span>
                      <span className="text-[10px]">{count>0?`${count} items`:tc.paused?'⏸':'—'}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <PizzaDialog state={pizzaDialog} onOpenChange={o=>setPizzaDialog(s=>({...s,open:o}))} onAdd={addToCart}/>
      <CoffeeDialog state={coffeeDialog} onOpenChange={o=>setCoffeeDialog(s=>({...s,open:o}))} onAdd={addToCart}/>
      <ChineseDialog state={chineseDialog} onOpenChange={o=>setChineseDialog(s=>({...s,open:o}))} onAdd={addToCart}/>
    </div>
  );
}
