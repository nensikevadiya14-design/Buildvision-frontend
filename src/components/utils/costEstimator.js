import { getCost } from '../data/furniture';

export function computeCosts(rooms, objects) {
  const area = rooms.reduce((a, r) => a + r.w * r.h, 0) / 400;
  const areaSqft = Math.round(area * 10.764);

  const grouped = {};
  objects.forEach(o => {
    const n = o.nm || o.n || 'Item';
    if (!grouped[n]) grouped[n] = { qty: 0, lo: 0, hi: 0, i: o.i || 'default', c: o.c || '#888' };
    grouped[n].qty++;
    const c = getCost(n);
    grouped[n].lo = c[0]; grouped[n].hi = c[1];
  });

  let furniMin = 0, furniMax = 0;
  Object.values(grouped).forEach(g => { furniMin += g.lo * g.qty; furniMax += g.hi * g.qty; });

  const floorCost = Math.round(area * 900);
  const tilesCost = Math.round(area * 600);
  const paintCost = Math.round(area * 180);
  const elecCost = Math.round(area * 350);
  const plumbCost = Math.round(area * 280);
  const falseCeilCost = Math.round(area * 450);
  const civilTotal = floorCost + tilesCost + paintCost + elecCost + plumbCost + falseCeilCost;
  const civilBreakdown = [
    { label: 'Flooring', rate: '₹900/m²', cost: floorCost },
    { label: 'Tile Work', rate: '₹600/m²', cost: tilesCost },
    { label: 'Paint', rate: '₹180/m²', cost: paintCost },
    { label: 'Electrical', rate: '₹350/m²', cost: elecCost },
    { label: 'Plumbing', rate: '₹280/m²', cost: plumbCost },
    { label: 'False Ceiling', rate: '₹450/m²', cost: falseCeilCost },
  ];

  const grandMin = furniMin + civilTotal;
  const grandMax = furniMax + civilTotal;
  const gstMin = Math.round(grandMin * 0.12);
  const gstMax = Math.round(grandMax * 0.12);
  const totalMin = ((grandMin + gstMin) / 100000).toFixed(2);
  const totalMax = ((grandMax + gstMax) / 100000).toFixed(2);

  // Live badge
  let liveBadge;
  const totalMinN = (grandMin + gstMin);
  const totalMaxN = (grandMax + gstMax);
  if (totalMaxN < 100000) {
    liveBadge = '₹' + Math.round(totalMinN / 1000) + 'k–' + Math.round(totalMaxN / 1000) + 'k';
  } else {
    liveBadge = '₹' + (totalMinN / 100000).toFixed(1) + 'L–' + (totalMaxN / 100000).toFixed(1) + 'L';
  }

  return {
    area, areaSqft, grouped, furniMin, furniMax,
    civilTotal, civilBreakdown, grandMin, grandMax,
    gstMin, gstMax, totalMin, totalMax, liveBadge,
  };
}
