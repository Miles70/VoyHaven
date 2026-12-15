// Keep the provider state distinct from the status of the payment.
const labels = {
  en: ['Created', 'Awaiting ticket issuance', 'Ticket issued', 'Cancelled', 'Cancelled with charges'],
  tr: ['Oluşturuldu', 'Biletleme bekleniyor', 'Bilet kesildi', 'İptal edildi', 'Kesintili iptal edildi'],
  de: ['Erstellt', 'Ticketausstellung ausstehend', 'Ticket ausgestellt', 'Storniert', 'Kostenpflichtig storniert'],
  fr: ['Créée', 'En attente d’émission du billet', 'Billet émis', 'Annulée', 'Annulée avec frais'],
  ru: ['Создано', 'Ожидается выпуск билета', 'Билет выпущен', 'Отменено', 'Отменено со сбором'],
  es: ['Creada', 'Pendiente de emisión del billete', 'Billete emitido', 'Cancelada', 'Cancelada con cargos'],
  ar: ['تم الإنشاء', 'بانتظار إصدار التذكرة', 'تم إصدار التذكرة', 'تم الإلغاء', 'تم الإلغاء مع رسوم'],
  pt: ['Criada', 'Aguardando emissão da passagem', 'Passagem emitida', 'Cancelada', 'Cancelada com taxas'],
  it: ['Creata', 'In attesa di emissione del biglietto', 'Biglietto emesso', 'Annullata', 'Annullata con penali'],
  zh: ['已创建', '等待出票', '已出票', '已取消', '已取消并收取费用'],
  nl: ['Aangemaakt', 'Wacht op ticketuitgifte', 'Ticket uitgegeven', 'Geannuleerd', 'Geannuleerd met kosten'],
  nb: ['Opprettet', 'Venter på billettutstedelse', 'Billett utstedt', 'Kansellert', 'Kansellert med gebyr'],
  sv: ['Skapad', 'Väntar på biljettutfärdande', 'Biljett utfärdad', 'Avbokad', 'Avbokad med avgift'],
  da: ['Oprettet', 'Afventer billetudstedelse', 'Billet udstedt', 'Annulleret', 'Annulleret med gebyr'],
  fi: ['Luotu', 'Odotetaan lipun myöntämistä', 'Lippu myönnetty', 'Peruttu', 'Peruttu maksua vastaan'],
  ja: ['作成済み', '発券待ち', '発券済み', 'キャンセル済み', '手数料ありでキャンセル済み'],
  ko: ['생성됨', '발권 대기 중', '발권 완료', '취소됨', '수수료 부과 후 취소됨'],
  pl: ['Utworzona', 'Oczekiwanie na wystawienie biletu', 'Bilet wystawiony', 'Anulowana', 'Anulowana z opłatą'],
};
export function flightLabel(booking, language) {
  if (booking?.kind !== 'flight') return '';
  const copy = labels[language] || labels.en;
  switch (booking.reservation?.status?.toUpperCase()) {
    case 'CREATED': return copy[0];
    case 'PENDING_CONFIRMATION': return copy[1];
    case 'CONFIRMED': return booking.status === 'confirmed' ? copy[2] : copy[1];
    case 'CANCELLED': case 'CANCELED': return copy[3];
    case 'CANCELLED_WITH_CHARGES': return copy[4];
    default: return '';
  }
}
