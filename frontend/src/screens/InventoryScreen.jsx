import React, { useEffect, useState } from 'react';
import usePredictionStore from '../stores/usePredictionStore';
import useItemStore from '../stores/useItemStore';
import PremiumModal from '../components/PremiumModal';

const STOCK_LEVELS = [
  { max: 30, label: '충분', color: '#3182f6', bg: '#e8f3ff' },
  { max: 60, label: '여유', color: '#00b894', bg: '#e6fcf5' },
  { max: 85, label: '부족', color: '#7c3aed', bg: '#f3f0ff' },
  { max: Infinity, label: '고갈', color: '#e53935', bg: '#fff0f0' },
];

function getStockLevel(riskPercentage) {
  return STOCK_LEVELS.find((l) => riskPercentage <= l.max);
}

export default function InventoryScreen() {
  const { inventory, fetchInventory } = usePredictionStore();
  const { addItem, deleteItem } = useItemStore();
  const [showModal, setShowModal] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  const [purchaseUrl, setPurchaseUrl] = useState('');

  useEffect(() => { fetchInventory(); }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!name.trim()) { alert('품목명을 입력해 주세요'); return; }
    const result = await addItem(name.trim(), emoji || undefined, purchaseUrl || undefined);
    if (result.success) {
      setShowModal(false); setName(''); setEmoji(''); setPurchaseUrl('');
      fetchInventory();
    } else if (result.code === 'PREMIUM_REQUIRED') {
      setShowModal(false);
      setShowPremiumModal(true);
    } else { alert(result.error); }
  };

  const handleDelete = async (itemId, itemName) => {
    if (window.confirm(`"${itemName}" 품목을 삭제할까요?`)) {
      await deleteItem(itemId);
      fetchInventory();
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.pageTitle}>재고 관리</h2>
        <button style={styles.addBtnHeader} onClick={() => setShowModal(true)}>+ 추가</button>
      </div>

      {inventory.length === 0 ? (
        <div style={styles.emptyState}>
          <span style={styles.emptyIcon}>📋</span>
          <h3 style={styles.emptyTitle}>아직 등록된 품목이 없어요</h3>
          <p style={styles.emptyDesc}>자주 구매하는 생필품을 추가해 보세요</p>
          <button style={styles.emptyBtn} onClick={() => setShowModal(true)}>품목 추가하기</button>
        </div>
      ) : (
        <div style={styles.cardList}>
          {inventory.map((item) => {
            const stock = getStockLevel(item.riskPercentage);
            return (
              <div key={item.itemId} style={styles.card} data-testid={`inventory-card-${item.itemId}`}>
                <div style={styles.cardTop}>
                  <span style={styles.cardEmoji}>{item.emoji}</span>
                  <div style={styles.cardInfo}>
                    <span style={styles.cardName}>{item.itemName}</span>
                    <span style={styles.cardCycle}>
                      {item.averageCycle ? `평균 ${item.averageCycle}일 주기` : '데이터 수집 중'}
                    </span>
                  </div>
                  <div style={{ ...styles.badge, backgroundColor: stock.bg, color: stock.color }}>{stock.label}</div>
                  <button style={styles.deleteBtn} onClick={() => handleDelete(item.itemId, item.itemName)}>✕</button>
                </div>

                <div style={styles.progressBg}>
                  <div style={{ ...styles.progressBar, width: `${Math.min(item.riskPercentage, 100)}%`, backgroundColor: stock.color }} />
                </div>

                <div style={styles.cardBottom}>
                  <span style={{ fontSize: '12px', color: stock.color, fontWeight: '700' }}>{item.riskPercentage}%</span>
                  {item.remainingDays !== null && (
                    <span style={styles.remainingText}>{item.remainingDays}일 후 소진 예상</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button data-testid="add-item-button" style={styles.fab} onClick={() => setShowModal(true)}>
        <span style={styles.fabIcon}>+</span>
      </button>

      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>품목 추가</h3>
            <form onSubmit={handleAddItem}>
              <input data-testid="add-item-name-input" style={styles.modalInput} placeholder="품목명" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} autoFocus />
              <input data-testid="add-item-emoji-input" style={styles.modalInput} placeholder="이모지 (선택)" value={emoji} onChange={(e) => setEmoji(e.target.value)} />
              <input data-testid="add-item-url-input" style={styles.modalInput} placeholder="구매 URL (선택)" value={purchaseUrl} onChange={(e) => setPurchaseUrl(e.target.value)} />
              <div style={styles.modalBtns}>
                <button type="button" style={styles.modalCancel} onClick={() => setShowModal(false)}>취소</button>
                <button data-testid="add-item-submit-button" type="submit" style={styles.modalSubmit}>추가하기</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPremiumModal && <PremiumModal onClose={() => setShowPremiumModal(false)} />}
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  pageTitle: { fontSize: '22px', fontWeight: '800', color: '#191f28', letterSpacing: '-0.5px' },
  addBtnHeader: { padding: '8px 16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 2px 8px rgba(49,130,246,0.3)' },

  cardList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  card: { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  cardTop: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' },
  cardEmoji: { fontSize: '30px' },
  cardInfo: { flex: 1, display: 'flex', flexDirection: 'column' },
  cardName: { fontSize: '15px', fontWeight: '700', color: '#191f28' },
  cardCycle: { fontSize: '12px', color: '#8b95a1', marginTop: '2px' },
  badge: { padding: '4px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: '700' },
  deleteBtn: { background: 'none', border: 'none', fontSize: '16px', color: '#d1d6db', cursor: 'pointer', padding: '4px', marginLeft: '4px' },

  progressBg: { height: '4px', backgroundColor: '#f2f4f6', borderRadius: '2px', marginBottom: '10px' },
  progressBar: { height: '4px', borderRadius: '2px', transition: 'width 0.4s ease' },
  cardBottom: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  remainingText: { fontSize: '12px', color: '#8b95a1' },

  fab: { position: 'fixed', bottom: '90px', right: '24px', width: '52px', height: '52px', borderRadius: '16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', cursor: 'pointer', boxShadow: '0 4px 16px rgba(49,130,246,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  fabIcon: { fontSize: '26px', fontWeight: '300', lineHeight: 1 },

  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#fff', borderRadius: '20px', padding: '28px 24px', width: '90%', maxWidth: '380px' },
  modalTitle: { fontSize: '18px', fontWeight: '800', color: '#191f28', marginBottom: '20px' },
  modalInput: { width: '100%', padding: '14px 16px', border: 'none', borderRadius: '12px', fontSize: '15px', backgroundColor: '#f2f4f6', outline: 'none', marginBottom: '10px', color: '#191f28' },
  modalBtns: { display: 'flex', gap: '10px', marginTop: '14px' },
  modalCancel: { flex: 1, padding: '14px', backgroundColor: '#f2f4f6', color: '#4e5968', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  modalSubmit: { flex: 1, padding: '14px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },

  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' },
  emptyIcon: { fontSize: '56px', marginBottom: '16px' },
  emptyTitle: { fontSize: '18px', fontWeight: '700', color: '#191f28', marginBottom: '6px' },
  emptyDesc: { fontSize: '14px', color: '#8b95a1', marginBottom: '24px' },
  emptyBtn: { padding: '14px 28px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
};
