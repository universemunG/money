// 임시 데이터 상태 관리 객체 (실제 운영 시 상단 firebaseConfig 주입 필요)
let state = {
  activeTab: 'sales', // 'sales' 또는 'rentals'
  sales: [
    { id: '1', client: '테스트 거래처(주)', amount: 550000, repairDate: '2026-06-11', paymentMethod: 'tax', isCompleted: false, createdAt: Date.now() }
  ],
  rentals: [
    { id: '1', rentalItem: '대형 빔프로젝터 X-100', amount: 120000, renterName: '김철수', renterPhone: '010-1234-5678', rentalStartDate: '2026-06-01', rentalEndDate: '2026-12-01', isCompleted: false, createdAt: Date.now() }
  ],
  selectedMethod: 'tax'
};

// DOM 요소 캐싱
const tabSalesBtn = document.getElementById('tab-sales');
const tabRentalsBtn = document.getElementById('tab-rentals');
const formSales = document.getElementById('form-sales');
const formRentals = document.getElementById('form-rentals');
const listContainer = document.getElementById('list-container');
const statsContainer = document.getElementById('stats-container');
const shareArea = document.getElementById('share-area');

// 초기 실행 및 렌더링
window.addEventListener('DOMContentLoaded', () => {
  renderShareStatus();
  updateUI();
  
  // 탭 클릭 이벤트
  tabSalesBtn.addEventListener('click', () => switchTab('sales'));
  tabRentalsBtn.addEventListener('click', () => switchTab('rentals'));

  // 증빙 선택 버튼 이벤트
  document.querySelectorAll('.method-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.method-btn').forEach(b => b.className = 'method-btn py-2 px-2 text-xs font-bold rounded-xl border flex flex-col items-center border-slate-200 text-slate-600');
      e.target.className = 'method-btn py-2 px-2 text-xs font-bold rounded-xl border flex flex-col items-center border-indigo-600 bg-indigo-50 text-indigo-700';
      state.selectedMethod = e.target.getAttribute('data-method');
    });
  });

  // 폼 서브밋 이벤트
  document.getElementById('sales-submit-form').addEventListener('submit', handleAddSale);
  document.getElementById('rentals-submit-form').addEventListener('submit', handleAddRental);
});

// 상단 연동 UI 표시
function renderShareStatus() {
  shareArea.innerHTML = `
    <div class="bg-slate-900 rounded-xl p-1.5 flex items-center border border-slate-800">
      <div class="px-3 py-1">
        <div class="text-[9px] text-slate-400 font-bold uppercase tracking-wider">장부 연동 모드</div>
        <div class="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
          <span class="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400"></span>개인 로컬 전용 브라우저 장부
        </div>
      </div>
    </div>
  `;
}

// 탭 교체 로직
function switchTab(tab) {
  state.activeTab = tab;
  if (tab === 'sales') {
    tabSalesBtn.className = 'flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 bg-slate-900 text-white shadow-md';
    tabRentalsBtn.className = 'flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50';
    formSales.classList.remove('hidden');
    formRentals.classList.add('hidden');
  } else {
    tabSalesBtn.className = 'flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50';
    tabRentalsBtn.className = 'flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 bg-slate-900 text-white shadow-md';
    formSales.classList.add('hidden');
    formRentals.classList.remove('hidden');
  }
  updateUI();
}

// UI 전체 새로고침
function updateUI() {
  renderStats();
  renderList();
  lucide.createIcons(); // 아이콘 렌더링
}

// 통계 현황 계산 및 출력
function renderStats() {
  if (state.activeTab === 'sales') {
    const total = state.sales.reduce((sum, s) => sum + s.amount, 0);
    const received = state.sales.filter(s => s.isCompleted).reduce((sum, s) => sum + s.amount, 0);
    const outstanding = total - received;

    statsContainer.innerHTML = `
      <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <span class="text-xs font-bold text-slate-500 uppercase">누적 총 매출액</span>
        <h3 class="text-2xl font-extrabold text-slate-900 mt-2">₩${total.toLocaleString()}</h3>
      </div>
      <div class="bg-emerald-500 rounded-2xl p-5 shadow-sm text-white">
        <span class="text-xs font-bold text-emerald-100 uppercase">수납 완료액</span>
        <h3 class="text-2xl font-extrabold mt-2">₩${received.toLocaleString()}</h3>
      </div>
      <div class="bg-amber-500 rounded-2xl p-5 shadow-sm text-white">
        <span class="text-xs font-bold text-amber-100 uppercase">매출 미수금액</span>
        <h3 class="text-2xl font-extrabold mt-2">₩${outstanding.toLocaleString()}</h3>
      </div>
    `;
  } else {
    const total = state.rentals.reduce((sum, r) => sum + r.amount, 0);
    const received = state.rentals.filter(r => r.isCompleted).reduce((sum, r) => sum + r.amount, 0);
    const outstanding = total - received;

    statsContainer.innerHTML = `
      <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
        <span class="text-xs font-bold text-slate-500 uppercase">전체 약정 렌탈 총액</span>
        <h3 class="text-2xl font-extrabold text-indigo-900 mt-2">₩${total.toLocaleString()}</h3>
      </div>
      <div class="bg-teal-600 rounded-2xl p-5 shadow-sm text-white">
        <span class="text-xs font-bold text-teal-100 uppercase">렌탈 수납완료 총액</span>
        <h3 class="text-2xl font-extrabold mt-2">₩${received.toLocaleString()}</h3>
      </div>
      <div class="bg-amber-500 rounded-2xl p-5 shadow-sm text-white">
        <span class="text-xs font-bold text-amber-100 uppercase">렌탈 미수금액</span>
        <h3 class="text-2xl font-extrabold mt-2">₩${outstanding.toLocaleString()}</h3>
      </div>
    `;
  }
}

// 대장 목록 출력
function renderList() {
  listContainer.innerHTML = '';

  if (state.activeTab === 'sales') {
    if (state.sales.length === 0) {
      listContainer.innerHTML = `<div class="bg-white rounded-2xl py-12 text-center text-slate-400 text-sm font-semibold border border-slate-200">해당하는 매출 내역이 없습니다.</div>`;
      return;
    }

    state.sales.forEach(item => {
      const card = document.createElement('div');
      card.className = `bg-white rounded-2xl border p-4 flex items-center justify-between gap-3 ${item.isCompleted ? 'border-slate-200 opacity-90' : 'border-amber-300 ring-1 ring-amber-100'}`;
      card.innerHTML = `
        <div class="flex items-center gap-3 min-w-0">
          <button class="p-1.5 rounded-xl shrink-0 ${item.isCompleted ? 'text-emerald-500 bg-emerald-50' : 'text-amber-500 bg-amber-50'}" onclick="toggleSaleStatus('${item.id}')">
            <i data-lucide="${item.isCompleted ? 'check-square' : 'x-circle'}" class="w-5 h-5"></i>
          </button>
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <h4 class="font-extrabold text-slate-900 text-sm truncate">${item.client}</h4>
              <span class="text-[10px] px-2 py-0.5 rounded font-bold bg-indigo-100 text-indigo-800">${item.paymentMethod.toUpperCase()}</span>
            </div>
            ${item.repairDate ? `<div class="flex items-center gap-1 text-[11px] text-indigo-600 font-bold mt-1 bg-indigo-50/50 px-2 py-0.5 rounded-md w-fit"><i data-lucide="wrench" class="w-3 h-3"></i>정비일: ${item.repairDate}</div>` : ''}
          </div>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <div class="text-right">
            <div class="text-base font-black text-slate-900">₩${item.amount.toLocaleString()}</div>
            <span class="text-[10px] font-bold ${item.isCompleted ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'} px-1.5 py-0.5 rounded border">${item.isCompleted ? '수납완료' : '미수금'}</span>
          </div>
          <button class="p-2 text-slate-400 hover:text-rose-600 transition-colors" onclick="deleteSale('${item.id}')">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      `;
      listContainer.appendChild(card);
    });
  } else {
    if (state.rentals.length === 0) {
      listContainer.innerHTML = `<div class="bg-white rounded-2xl py-12 text-center text-slate-400 text-sm font-semibold border border-slate-200">등록된 렌탈 내역이 없습니다.</div>`;
      return;
    }

    state.rentals.forEach(item => {
      const card = document.createElement('div');
      card.className = `bg-white rounded-2xl border p-4 flex items-center justify-between gap-3 ${item.isCompleted ? 'border-slate-200 opacity-90' : 'border-amber-300 ring-1 ring-amber-100'}`;
      card.innerHTML = `
        <div class="flex items-center gap-3 min-w-0">
          <button class="p-1.5 rounded-xl shrink-0 ${item.isCompleted ? 'text-teal-600 bg-teal-50' : 'text-amber-500 bg-amber-50'}" onclick="toggleRentalStatus('${item.id}')">
            <i data-lucide="${item.isCompleted ? 'check-square' : 'x-circle'}" class="w-5 h-5"></i>
          </button>
          <div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <h4 class="font-extrabold text-slate-900 text-sm truncate"><i data-lucide="package" class="w-4 h-4 inline mr-1 text-slate-400"></i>${item.rentalItem}</h4>
              <span class="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">${item.renterName}</span>
            </div>
            <div class="text-[11px] text-slate-500 mt-1">기간: ${item.rentalStartDate || '미정'} ~ ${item.rentalEndDate || '미정'}</div>
          </div>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <div class="text-right">
            <div class="text-base font-black text-slate-900">₩${item.amount.toLocaleString()}</div>
            <span class="text-[10px] font-bold ${item.isCompleted ? 'text-teal-600 bg-teal-50' : 'text-amber-600 bg-amber-50'} px-1.5 py-0.5 rounded border">${item.isCompleted ? '계약완료' : '렌탈중'}</span>
          </div>
          <button class="p-2 text-slate-400 hover:text-rose-600 transition-colors" onclick="deleteRental('${item.id}')">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      `;
      listContainer.appendChild(card);
    });
  }
}

// 수입 매출 등록 처리
function handleAddSale(e) {
  e.preventDefault();
  const client = document.getElementById('input-client').value;
  const amount = Number(document.getElementById('input-amount').value);
  const repairDate = document.getElementById('input-repair-date').value;

  const newSale = {
    id: Date.now().toString(),
    client,
    amount,
    repairDate,
    paymentMethod: state.selectedMethod,
    isCompleted: false,
    createdAt: Date.now()
  };

  state.sales.unshift(newSale);
  document.getElementById('sales-submit-form').reset();
  updateUI();
  alert("수입 매출 내역이 등록되었습니다.");
}

// 렌탈 등록 처리
function handleAddRental(e) {
  e.preventDefault();
  const rentalItem = document.getElementById('input-rental-item').value;
  const amount = Number(document.getElementById('input-rental-amount').value);
  const rentalStartDate = document.getElementById('input-rental-start').value;
  const rentalEndDate = document.getElementById('input-rental-end').value;
  const renterName = document.getElementById('input-renter-name').value;
  const renterPhone = document.getElementById('input-renter-phone').value;

  const newRental = {
    id: Date.now().toString(),
    rentalItem,
    amount,
    rentalStartDate,
    rentalEndDate,
    renterName,
    renterPhone,
    isCompleted: false,
    createdAt: Date.now()
  };

  state.rentals.unshift(newRental);
  document.getElementById('rentals-submit-form').reset();
  updateUI();
  alert("렌탈 계약이 등록되었습니다.");
}

// 전역 범위 상태전환 및 삭제 바인딩용 함수 (브라우저 inline onclick 대응)
window.toggleSaleStatus = function(id) {
  const item = state.sales.find(s => s.id === id);
  if (item) item.isCompleted = !item.isCompleted;
  updateUI();
};

window.toggleRentalStatus = function(id) {
  const item = state.rentals.find(r => r.id === id);
  if (item) item.isCompleted = !item.isCompleted;
  updateUI();
};

window.deleteSale = function(id) {
  if (confirm("이 매출 내역을 삭제하시겠습니까?")) {
    state.sales = state.sales.filter(s => s.id !== id);
    updateUI();
  }
};

window.deleteRental = function(id) {
  if (confirm("이 렌탈 정보를 삭제하시겠습니까?")) {
    state.rentals = state.rentals.filter(r => r.id !== id);
    updateUI();
  }
};