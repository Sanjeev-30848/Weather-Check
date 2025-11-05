(() => {
	const LS_KEY = 'weather_cards_v1';

	// Elements
	const form = document.getElementById('weatherForm');
	const cardsGrid = document.getElementById('cardsGrid');
	const emptyState = document.getElementById('emptyState');
	const clearAllBtn = document.getElementById('clearAll');

	// Inputs
	const inp = {
		city: document.getElementById('city'),
		country: document.getElementById('country'),
		unit: document.getElementById('unit'),
		temp: document.getElementById('temp'),
		feels: document.getElementById('feels'),
		condition: document.getElementById('condition'),
		humidity: document.getElementById('humidity'),
		wind: document.getElementById('wind'),
		windUnit: document.getElementById('windUnit')
	};

	const errs = {
		city: document.getElementById('err-city'),
		temp: document.getElementById('err-temp'),
		feels: document.getElementById('err-feels'),
		humidity: document.getElementById('err-humidity')
	};

	// Icons mapping (simple emoji set)
	function condIcon(cond){
		if(!cond) return '☀️';
		const s = cond.toLowerCase();
		if(s.includes('rain')||s.includes('drizzle')) return '☔️';
		if(s.includes('snow')) return '❄️';
		if(s.includes('cloud')) return '☁️';
		if(s.includes('haze')||s.includes('fog')||s.includes('mist')) return '🌫️';
		if(s.includes('storm')||s.includes('thunder')) return '⛈️';
		if(s.includes('wind')||s.includes('breez')) return '🍃';
		return '☀️';
	}

	// Storage
	function load(){
		try{
			const raw = localStorage.getItem(LS_KEY);
			return raw ? JSON.parse(raw) : [];
		}catch(e){ return []; }
	}
	function save(items){ localStorage.setItem(LS_KEY, JSON.stringify(items)); }

	// Helpers
	function nowTs(){ return Date.now(); }
	function timeAgo(ts){
		const s = Math.max(0, Math.floor((Date.now()-ts)/1000));
		if(s < 60) return `${s} sec ago`;
		const m = Math.floor(s/60);
		if(m < 60) return `${m} min ago`;
		const h = Math.floor(m/60);
		if(h < 24) return `${h} hr ago`;
		const d = Math.floor(h/24);
		return `${d} day${d>1?'s':''} ago`;
	}
	function fmtTemp(v){ return (v === '' || v === null || v === undefined) ? '—' : `${Math.round(Number(v))}`; }
	function fmtWind(v){ if(v === ''||v==null) return '—'; return parseFloat(v).toFixed(1); }

	// Render
	let items = load();
	function render(){
		cardsGrid.innerHTML = '';
		if(items.length === 0){
			emptyState.style.display = 'flex';
			cardsGrid.style.display = 'none';
			return;
		}
		emptyState.style.display = 'none';
		cardsGrid.style.display = 'grid';

		items.forEach((it, idx) => {
			const el = document.createElement('article');
			el.className = 'card';
			el.setAttribute('data-id', it.id);

			el.innerHTML = `
				<div class="card-head">
					<div>
						<div class="city">${escapeHtml(it.city)} ${it.country?('<small class="meta">,'+escapeHtml(it.country)+'</small>'):''}</div>
						<div class="meta">${escapeHtml(it.condition || '')}</div>
					</div>
					<div class="cond">
						<div class="icon" aria-hidden="true">${condIcon(it.condition)}</div>
						<div style="text-align:right">
							<div class="temp">${fmtTemp(it.temp)}${it.unit||''}</div>
							<div class="sub">
								<div class="kv">Feels ${fmtTemp(it.feels)}${it.unit||''}</div>
								<div class="kv">Hum ${it.humidity !== undefined && it.humidity !== '' ? it.humidity + '%' : '—'}</div>
							</div>
						</div>
					</div>
				</div>

				<div class="card-foot">
					<small>${fmtWind(it.wind)} ${it.windUnit || ''}</small>
					<div style="display:flex;gap:8px;align-items:center">
						<small id="t-${it.id}">${timeAgo(it.updatedAt)}</small>
						<button class="remove" data-action="remove" data-id="${it.id}" aria-label="Remove ${escapeHtml(it.city)}">Remove</button>
					</div>
				</div>
			`;
			cardsGrid.appendChild(el);
		});
	}

	// Basic escaping for text insertion
	function escapeHtml(s = ''){
		return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
	}

	// Validation
	function clearErrors(){
		Object.values(errs).forEach(e => e.textContent = '');
	}
	function validate(values){
		clearErrors();
		let ok = true;
		if(!values.city || !values.city.trim()){
			errs.city.textContent = 'City is required.';
			ok = false;
		}
		['temp','feels'].forEach(k => {
			const v = values[k];
			if(v !== '' && v !== null && isNaN(Number(v))){
				errs[k].textContent = 'Enter a number.';
				ok = false;
			}
		});
		const h = values.humidity;
		if(h !== '' && h !== null && (isNaN(Number(h)) || Number(h) < 0 || Number(h) > 100)){
			errs.humidity.textContent = 'Humidity must be 0–100.';
			ok = false;
		}
		return ok;
	}

	// Actions
	form.addEventListener('submit', e => {
		e.preventDefault();
		const values = {
			city: inp.city.value.trim(),
			country: inp.country.value.trim(),
			unit: inp.unit.value,
			temp: inp.temp.value === '' ? '' : Number(inp.temp.value),
			feels: inp.feels.value === '' ? '' : Number(inp.feels.value),
			condition: inp.condition.value.trim(),
			humidity: inp.humidity.value === '' ? '' : Number(inp.humidity.value),
			wind: inp.wind.value === '' ? '' : Number(inp.wind.value),
			windUnit: inp.windUnit.value
		};
		if(!validate(values)) return;

		const card = Object.assign({}, values, { id: 'c'+Date.now()+Math.random().toString(36).slice(2,7), updatedAt: nowTs() });
		items.unshift(card); // newest first
		save(items);
		render();
		form.reset();
		inp.city.focus();
	});

	// Remove via event delegation
	cardsGrid.addEventListener('click', e => {
		const btn = e.target.closest('button[data-action="remove"]');
		if(!btn) return;
		const id = btn.getAttribute('data-id');
		items = items.filter(i => i.id !== id);
		save(items);
		render();
	});

	// Clear all
	clearAllBtn.addEventListener('click', () => {
		if(items.length === 0) return;
		if(!confirm('Clear all cards? This cannot be undone.')) return;
		items = [];
		save(items);
		render();
	});

	// Update time-ago displays every 30s
	setInterval(() => {
		items.forEach(it => {
			const el = document.getElementById('t-'+it.id);
			if(el) el.textContent = timeAgo(it.updatedAt);
		});
	}, 30000);

	// Initial render
	render();
})();

// Project configured for React tooling: package.json added. Run `npm install` in d:\Assignment 1 to install dependencies.
