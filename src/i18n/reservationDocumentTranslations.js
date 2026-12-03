import flightDetailLabels from './flightDetailLabels.js';

const keys = [
  'hotel', 'flight', 'provisional', 'record', 'stay', 'itinerary', 'outbound', 'inbound',
  'airline', 'departure', 'arrival', 'connection', 'stops', 'baggage', 'travelers',
  'holder', 'cancelled', 'downloadError',
];

const rows = {
  en: 'Hotel reservation document|Flight reservation document|This reservation is not confirmed. This document is not a ticket or voucher.|Reservation details|Stay|Flight itinerary|Outbound|Return|Airline|Departure|Arrival|Connection|Intermediate stops|Included baggage|Passengers / Guests|Booking holder|Cancelled|Could not download the PDF. Please try again.',
  tr: 'Otel rezervasyon belgesi|Uçuş rezervasyon belgesi|Bu rezervasyon kesinleşmemiştir. Bu belge bilet veya voucher yerine geçmez.|Rezervasyon bilgileri|Konaklama|Uçuş planı|Gidiş|Dönüş|Havayolu|Kalkış|Varış|Aktarma|Ara duraklar|Dahil bagaj|Yolcular / Misafirler|Rezervasyon sahibi|İptal edildi|PDF indirilemedi. Tekrar dene.',
  de: 'Hotelbuchungsdokument|Flugbuchungsdokument|Diese Buchung ist nicht bestätigt. Dieses Dokument gilt weder als Ticket noch als Voucher.|Buchungsdetails|Aufenthalt|Flugplan|Hinflug|Rückflug|Fluggesellschaft|Abflug|Ankunft|Umstieg|Zwischenstopps|Enthaltenes Gepäck|Reisende / Gäste|Buchungsinhaber|Storniert|Die PDF-Datei konnte nicht heruntergeladen werden. Bitte versuche es erneut.',
  fr: 'Document de réservation hôtelière|Document de réservation de vol|Cette réservation n’est pas confirmée. Ce document ne fait office ni de billet ni de bon d’échange.|Détails de la réservation|Séjour|Itinéraire de vol|Aller|Retour|Compagnie aérienne|Départ|Arrivée|Correspondance|Escales intermédiaires|Bagages inclus|Passagers / Voyageurs|Titulaire de la réservation|Annulée|Le PDF n’a pas pu être téléchargé. Réessaie.',
  ru: 'Документ о бронировании отеля|Документ о бронировании рейса|Бронирование ещё не подтверждено. Этот документ не является билетом или ваучером.|Сведения о бронировании|Проживание|Маршрут перелёта|Туда|Обратно|Авиакомпания|Вылет|Прилёт|Пересадка|Промежуточные остановки|Включённый багаж|Пассажиры / Гости|Владелец бронирования|Отменено|Не удалось скачать PDF. Попробуйте ещё раз.',
  es: 'Documento de reserva de hotel|Documento de reserva de vuelo|Esta reserva no está confirmada. Este documento no es un billete ni un bono.|Detalles de la reserva|Estancia|Itinerario de vuelo|Ida|Vuelta|Aerolínea|Salida|Llegada|Conexión|Escalas intermedias|Equipaje incluido|Pasajeros / Huéspedes|Titular de la reserva|Cancelada|No se pudo descargar el PDF. Inténtalo de nuevo.',
  ar: 'وثيقة حجز الفندق|وثيقة حجز الرحلة|هذا الحجز غير مؤكد. لا تُعد هذه الوثيقة تذكرة أو قسيمة.|تفاصيل الحجز|الإقامة|مسار الرحلة|الذهاب|العودة|شركة الطيران|المغادرة|الوصول|رحلة ربط|التوقفات الوسيطة|الأمتعة المشمولة|المسافرون / الضيوف|صاحب الحجز|ملغى|تعذّر تنزيل ملف PDF. يُرجى المحاولة مرة أخرى.',
  pt: 'Documento de reserva de hotel|Documento de reserva de voo|Esta reserva ainda não foi confirmada. Este documento não vale como passagem ou voucher.|Detalhes da reserva|Estadia|Itinerário do voo|Ida|Volta|Companhia aérea|Partida|Chegada|Conexão|Escalas intermediárias|Bagagem incluída|Passageiros / Hóspedes|Titular da reserva|Cancelada|Não foi possível baixar o PDF. Tente novamente.',
  it: 'Documento di prenotazione alberghiera|Documento di prenotazione del volo|Questa prenotazione non è confermata. Il documento non vale come biglietto né come voucher.|Dettagli della prenotazione|Soggiorno|Itinerario di volo|Andata|Ritorno|Compagnia aerea|Partenza|Arrivo|Coincidenza|Scali intermedi|Bagaglio incluso|Passeggeri / Ospiti|Intestatario della prenotazione|Annullata|Impossibile scaricare il PDF. Riprova.',
  zh: '酒店预订文件|航班预订文件|此预订尚未确认。本文件不能作为机票或兑换凭证使用。|预订详情|住宿|航班行程|去程|回程|航空公司|出发|抵达|转机|中途停留|已含行李|乘客／住客|预订人|已取消|无法下载 PDF，请重试。',
  nl: 'Hotelreserveringsdocument|Vluchtreserveringsdocument|Deze reservering is nog niet bevestigd. Dit document geldt niet als ticket of voucher.|Reserveringsgegevens|Verblijf|Vluchtschema|Heenvlucht|Terugvlucht|Luchtvaartmaatschappij|Vertrek|Aankomst|Overstap|Tussenstops|Inbegrepen bagage|Passagiers / Gasten|Reserveringshouder|Geannuleerd|De PDF kon niet worden gedownload. Probeer het opnieuw.',
  nb: 'Dokument for hotellbestilling|Dokument for flybestilling|Bestillingen er ikke bekreftet. Dokumentet gjelder ikke som billett eller kupong.|Bestillingsdetaljer|Opphold|Flyreiseplan|Utreise|Retur|Flyselskap|Avgang|Ankomst|Flybytte|Mellomstopp|Inkludert bagasje|Passasjerer / Gjester|Bestillingsinnehaver|Kansellert|PDF-filen kunne ikke lastes ned. Prøv på nytt.',
  sv: 'Bokningsdokument för hotell|Bokningsdokument för flyg|Bokningen är inte bekräftad. Dokumentet gäller inte som biljett eller voucher.|Bokningsuppgifter|Vistelse|Flygrutt|Utresa|Hemresa|Flygbolag|Avgång|Ankomst|Flygbyte|Mellanlandningar|Bagage som ingår|Passagerare / Gäster|Bokningsinnehavare|Avbokad|Det gick inte att ladda ned PDF-filen. Försök igen.',
  da: 'Dokument for hotelreservation|Dokument for flyreservation|Reservationen er ikke bekræftet. Dokumentet gælder ikke som billet eller voucher.|Reservationsoplysninger|Ophold|Flyrejseplan|Udrejse|Hjemrejse|Flyselskab|Afgang|Ankomst|Flyskift|Mellemlandinger|Inkluderet bagage|Passagerer / Gæster|Indehaver af reservationen|Annulleret|PDF-filen kunne ikke downloades. Prøv igen.',
  fi: 'Hotellivarauksen asiakirja|Lentovarauksen asiakirja|Varausta ei ole vahvistettu. Asiakirja ei kelpaa lipuksi tai voucheriksi.|Varauksen tiedot|Majoitus|Lentomatkan reitti|Menolento|Paluulento|Lentoyhtiö|Lähtö|Saapuminen|Koneenvaihto|Välilaskut|Hintaan sisältyvät matkatavarat|Matkustajat / Vieraat|Varauksen haltija|Peruutettu|PDF-tiedoston lataaminen epäonnistui. Yritä uudelleen.',
  ja: 'ホテル予約書類|航空便予約書類|この予約は確定していません。この書類は航空券やバウチャーとして使用できません。|予約内容|宿泊|フライト日程|往路|復路|航空会社|出発|到着|乗り継ぎ|経由地|料金に含まれる手荷物|搭乗者／宿泊者|予約者|キャンセル済み|PDFをダウンロードできませんでした。もう一度お試しください。',
  ko: '호텔 예약 문서|항공편 예약 문서|이 예약은 확정되지 않았습니다. 이 문서는 항공권이나 바우처로 사용할 수 없습니다.|예약 세부 정보|숙박|항공편 일정|가는 편|오는 편|항공사|출발|도착|환승|중간 경유|포함된 수하물|탑승객 / 투숙객|예약자|취소됨|PDF를 다운로드하지 못했습니다. 다시 시도해 주세요.',
  pl: 'Dokument rezerwacji hotelu|Dokument rezerwacji lotu|Rezerwacja nie jest potwierdzona. Ten dokument nie jest biletem ani voucherem.|Szczegóły rezerwacji|Pobyt|Plan lotu|Wylot|Powrót|Linia lotnicza|Odlot|Przylot|Przesiadka|Przystanki pośrednie|Bagaż w cenie|Pasażerowie / Goście|Posiadacz rezerwacji|Anulowano|Nie udało się pobrać PDF. Spróbuj ponownie.',
};

const fieldKeys = ['checkin', 'checkout', 'amount', 'status', 'support', 'flightReference', 'pending'];
const fieldRows = {
  en: 'Check-in|Check-out|Amount|Status|Support|Flight reference|Pending',
  tr: 'Giriş tarihi|Çıkış tarihi|Tutar|Durum|Destek|Uçuş referansı|Bekliyor',
  de: 'Check-in|Check-out|Betrag|Status|Kundenservice|Flugreferenz|Ausstehend',
  fr: 'Arrivée|Départ|Montant|Statut|Assistance|Référence du vol|En attente',
  ru: 'Заезд|Выезд|Сумма|Статус|Поддержка|Номер бронирования рейса|В ожидании',
  es: 'Entrada|Salida|Importe|Estado|Asistencia|Referencia del vuelo|Pendiente',
  ar: 'تسجيل الوصول|تسجيل المغادرة|المبلغ|الحالة|الدعم|مرجع الرحلة|قيد الانتظار',
  pt: 'Check-in|Check-out|Valor|Status|Suporte|Referência do voo|Pendente',
  it: 'Check-in|Check-out|Importo|Stato|Assistenza|Riferimento del volo|In attesa',
  zh: '入住日期|退房日期|金额|状态|客户支持|航班预订编号|待处理',
  nl: 'Inchecken|Uitchecken|Bedrag|Status|Klantenservice|Vluchtreferentie|In afwachting',
  nb: 'Innsjekking|Utsjekking|Beløp|Status|Kundeservice|Flyreferanse|Avventer',
  sv: 'Incheckning|Utcheckning|Belopp|Status|Kundservice|Flygreferens|Väntar',
  da: 'Indtjekning|Udtjekning|Beløb|Status|Kundeservice|Flyreference|Afventer',
  fi: 'Sisäänkirjautuminen|Uloskirjautuminen|Summa|Tila|Asiakastuki|Lennon varausviite|Odottaa',
  ja: 'チェックイン|チェックアウト|金額|ステータス|サポート|フライト予約番号|処理待ち',
  ko: '체크인|체크아웃|금액|상태|고객 지원|항공편 예약 번호|대기 중',
  pl: 'Zameldowanie|Wymeldowanie|Kwota|Status|Pomoc|Numer referencyjny lotu|Oczekuje',
};

export const reservationDocumentTranslations = Object.fromEntries(
  Object.entries(rows).map(([language, row]) => [
    language,
    {
      ...flightDetailLabels[language],
      ...Object.fromEntries(fieldRows[language].split('|').map((value, index) => [fieldKeys[index], value])),
      ...Object.fromEntries(row.split('|').map((value, index) => [keys[index], value])),
    },
  ]),
);

export function reservationDocumentCopy(language) {
  return reservationDocumentTranslations[language] || reservationDocumentTranslations.en;
}
