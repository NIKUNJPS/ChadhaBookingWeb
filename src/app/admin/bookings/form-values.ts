import type { Booking } from "@/types";
import { roomValue } from "@/lib/booking/admin-validation";
import type { BookingFormValues } from "@/components/admin/BookingForm";

export function emptyFormValues(prefill: Partial<BookingFormValues> = {}): BookingFormValues {
  return {
    fullName: "",
    mobile: "",
    altMobile: "",
    email: "",
    guests: "2",
    idProofType: "",
    idProofNumber: "",
    idProof2Type: "",
    idProof2Number: "",
    checkIn: "",
    checkOut: "",
    source: "phone",
    status: "confirmed",
    amount: "0",
    advance: "0",
    paymentMode: "",
    notes: "",
    specialRequest: "",
    ...prefill,
  };
}

export function bookingFormValues(b: Booking): { values: BookingFormValues; rooms: string[] } {
  return {
    values: {
      fullName: b.fullName,
      mobile: b.mobile,
      altMobile: b.altMobile,
      email: b.email,
      guests: String(b.guests),
      idProofType: b.idProofType,
      idProofNumber: b.idProofNumber,
      idProof2Type: b.idProof2Type,
      idProof2Number: b.idProof2Number,
      checkIn: b.checkIn,
      checkOut: b.checkOut,
      source: b.source,
      status: b.status,
      amount: String(b.amount),
      advance: String(b.advance),
      paymentMode: b.paymentMode,
      notes: b.notes,
      specialRequest: b.specialRequest,
    },
    rooms: b.assignedRooms.map(roomValue),
  };
}
