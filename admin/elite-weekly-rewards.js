(() => {
  const section = document.getElementById('view-eliteWeeklyRewards');
  const periodFilter = section.querySelector('#eliteWeeklyPeriod');
  const typeFilter = section.querySelector('#eliteWeeklyType');
  const statusFilter = section.querySelector('#eliteWeeklyStatus');
  const search = section.querySelector('#eliteWeeklySearch');
  const rows = section.querySelector('#eliteWeeklyRows');
  const issuedAmount = section.querySelector('#eliteWeeklyIssuedAmount');

  const periods = {
    '2026-12-21': '2026-12-27',
    '2026-12-14': '2026-12-20',
  };
  const tiers = {
    Agent: [
      [2_000_000, 60_000], [6_000_001, 140_000], [10_000_001, 180_000],
      [16_000_001, 240_000], [24_000_001, 400_000], [60_000_001, 800_000],
      [100_000_001, 1_000_000],
    ],
    BD: [
      [6_000_000, 200_000], [10_000_000, 400_000], [20_000_000, 600_000],
      [40_000_000, 800_000], [100_000_000, 1_000_000],
    ],
  };
  // Sample activity records use the weekly gift totals after weighting.
  const records = [
    ['2026-12-21', 'Agent', '510028', 'Rafi Khan', 'Orbit Agency', 24_800_000],
    ['2026-12-21', 'BD', '510028', 'Rafi Khan', 'Orbit BD 团队', 106_400_000],
    ['2026-12-21', 'Agent', '310001', 'Nadia Noor', 'Aurora Agency', 6_000_000.05],
    ['2026-12-21', 'BD', '510012', 'Ayaan Ali', 'Sunrise BD 团队', 41_820_000],
    ['2026-12-21', 'Agent', '310017', 'Maya Chen', 'Starlight Club', 16_000_001],
    ['2026-12-21', 'Agent', '310042', 'Layla Khan', 'Nova Voices', 210_000_000],
    ['2026-12-21', 'BD', '510040', 'Mina Das', 'Crescent BD 团队', 8_000_000],
    ['2026-12-14', 'Agent', '510028', 'Rafi Khan', 'Orbit Agency', 20_700_000, '2026-12-21 10:00:02'],
    ['2026-12-14', 'BD', '510028', 'Rafi Khan', 'Orbit BD 团队', 92_600_000, '2026-12-21 10:00:04'],
    ['2026-12-14', 'Agent', '310001', 'Nadia Noor', 'Aurora Agency', 6_000_001, '2026-12-21 10:00:01'],
    ['2026-12-14', 'BD', '510012', 'Ayaan Ali', 'Sunrise BD 团队', 100_000_000, '2026-12-21 10:00:05'],
    ['2026-12-14', 'Agent', '310017', 'Maya Chen', 'Starlight Club', 2_000_000, '2026-12-21 10:00:01'],
  ].flatMap(([period, type, uid, nickname, team, weeklyGiftTotal, issuedAt]) => {
    const gifts = Math.floor(weeklyGiftTotal);
    const tierIndex = tiers[type].findLastIndex(([minimum]) => gifts >= minimum);
    if (tierIndex < 0) return [];
    return [{
      period, type, uid, nickname, team, gifts, issuedAt,
      tier: tierIndex + 1,
      coins: tiers[type][tierIndex][1],
      status: issuedAt ? 'Issued' : 'Unissued',
    }];
  });

  function periodLabel(period) {
    return `${period} 至 ${periods[period]}`;
  }

  function render() {
    const query = search.value.trim();
    const filtered = records.filter(row =>
      row.period === periodFilter.value
      && (!typeFilter.value || row.type === typeFilter.value)
      && (!statusFilter.value || row.status === statusFilter.value)
      && row.uid.includes(query)
    );
    const issuedCoins = filtered.reduce((total, row) => total + (row.issuedAt ? row.coins : 0), 0);
    issuedAmount.textContent = fmt(issuedCoins);

    rows.innerHTML = filtered.length ? filtered.map(row => `
      <tr>
        <td>${periodLabel(row.period)}</td>
        <td>${row.type} 奖励</td>
        <td>${identityMerged(row.nickname, row.uid)}</td>
        <td>${row.team}</td>
        <td>${fmt(row.gifts)}</td>
        <td>第 ${row.tier} 档</td>
        <td class="money">${fmt(row.coins)}</td>
        <td>${statusBadge(row.status)}</td>
        <td>${row.issuedAt || '—'}</td>
      </tr>`).join('') : '<tr><td colspan="9"><div class="empty">暂无符合条件的奖励记录</div></td></tr>';
  }

  periodFilter.replaceChildren(...Object.keys(periods).map(period =>
    new Option(`${periodLabel(period)}（UTC+5）`, period)
  ));
  for (const filter of [periodFilter, typeFilter, statusFilter]) {
    filter.addEventListener('change', render);
  }
  search.addEventListener('input', render);
  render();

  if (location.hash === '#/rewards/elite-weekly') {
    goView('eliteWeeklyRewards');
    requestAnimationFrame(() => {
      document.querySelector('[data-view="eliteWeeklyRewards"]').scrollIntoView({ block: 'nearest' });
    });
  }
})();
