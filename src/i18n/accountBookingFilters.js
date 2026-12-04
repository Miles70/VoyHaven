// Filter labels, followed by the cancelled/completed badges and filtered empty state.
const labels = {
  tr: ['Aktif', 'Geçmiş', 'İptal edilen', 'İptal edildi', 'Tamamlandı', 'Bu bölümde rezervasyon yok.'],
  en: ['Active', 'Past', 'Cancelled', 'Cancelled', 'Completed', 'No bookings in this section.'],
  de: ['Aktiv', 'Vergangen', 'Storniert', 'Storniert', 'Abgeschlossen', 'Keine Buchungen in diesem Bereich.'],
  fr: ['En cours', 'Passées', 'Annulées', 'Annulée', 'Terminée', 'Aucune réservation dans cette rubrique.'],
  ru: ['Активные', 'Прошедшие', 'Отменённые', 'Отменено', 'Завершено', 'В этом разделе нет бронирований.'],
  es: ['Activas', 'Pasadas', 'Canceladas', 'Cancelada', 'Completada', 'No hay reservas en esta sección.'],
  ar: ['النشطة', 'السابقة', 'الملغاة', 'ملغى', 'مكتمل', 'لا توجد حجوزات في هذا القسم.'],
  pt: ['Ativas', 'Anteriores', 'Canceladas', 'Cancelada', 'Concluída', 'Nenhuma reserva nesta seção.'],
  it: ['Attive', 'Passate', 'Annullate', 'Annullata', 'Completata', 'Nessuna prenotazione in questa sezione.'],
  zh: ['进行中', '历史预订', '已取消', '已取消', '已完成', '此分类暂无预订。'],
  nl: ['Actief', 'Verleden', 'Geannuleerd', 'Geannuleerd', 'Voltooid', 'Geen boekingen in deze categorie.'],
  nb: ['Aktive', 'Tidligere', 'Avbestilte', 'Avbestilt', 'Fullført', 'Ingen bestillinger i denne kategorien.'],
  sv: ['Aktiva', 'Tidigare', 'Avbokade', 'Avbokad', 'Slutförd', 'Inga bokningar i den här kategorin.'],
  da: ['Aktive', 'Tidligere', 'Annullerede', 'Annulleret', 'Afsluttet', 'Ingen bookinger i denne kategori.'],
  fi: ['Aktiiviset', 'Menneet', 'Perutut', 'Peruttu', 'Päättynyt', 'Tässä osiossa ei ole varauksia.'],
  ja: ['有効な予約', '過去の予約', 'キャンセル済み', 'キャンセル済み', '完了', 'このカテゴリに予約はありません。'],
  ko: ['진행 중', '지난 예약', '취소된 예약', '취소됨', '완료됨', '이 분류에 예약이 없습니다.'],
  pl: ['Aktywne', 'Minione', 'Anulowane', 'Anulowana', 'Zakończona', 'Brak rezerwacji w tej kategorii.'],
};
export function bookingFilterCopy(language) {
  const [active, past, cancelled, cancelledStatus, completed, empty] = labels[language] || labels.en;
  return { groups: { active, past, cancelled }, statuses: { cancelled: cancelledStatus, completed }, empty };
}
