import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFlowText } from '../i18n/flowTranslations';
import './HotelReservationConfirmation.css';

export default function HotelReservationConfirmation({ booking }) {
  const ui = useFlowText();
  const { stay, reservation } = booking;

  return (
    <section className="hotelConfirmation" aria-labelledby="hotel-confirmation-title">
      <div className="hotelConfirmationMark" aria-hidden="true"><Check size={36} strokeWidth={2} /></div>
      <h1 id="hotel-confirmation-title">{ui('Otel rezervasyonun onaylandı')}</h1>
      {stay?.hotelName && <p className="hotelConfirmationName">{stay.hotelName}</p>}
      <div className="hotelConfirmationDetails">
        {reservation?.bookingId && <p>{ui('Sağlayıcı rezervasyon numarası: ')}<strong>{reservation.bookingId}</strong></p>}
        {booking.clientReference && <p>{ui('VoyHaven referansı: ')}<strong>{booking.clientReference}</strong> ({ui('Destek')})</p>}
        <p>{ui('Otel onay kodu: ')}<strong>{reservation?.hotelConfirmationCode || ui('Bekleniyor')}</strong></p>
      </div>
      <div className="hotelConfirmationActions">
        <Link to="/account">{ui('Rezervasyonlarım')}</Link>
        <Link to="/support">{ui('Destek')}</Link>
      </div>
    </section>
  );
}
