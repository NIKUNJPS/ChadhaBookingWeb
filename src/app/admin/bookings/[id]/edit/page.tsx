import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/admin/BookingForm";
import { admin } from "@/lib/booking/store";
import { bookingFormValues } from "../../form-values";

export const metadata: Metadata = { title: "Edit booking" };

export default async function EditBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await admin.getBooking(id);
  if (!booking) notFound();
  const { values, rooms } = bookingFormValues(booking);

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Edit {booking.id}</h1>
          <p>{booking.fullName}</p>
        </div>
      </div>
      <BookingForm bookingId={booking.id} initial={values} initialRooms={rooms} />
    </>
  );
}
