"use server";

import { submitEnquiry, type EnquiryResult } from "@/lib/enquiries/submit";
import { formToObject } from "@/lib/validation/schemas";
import { rateLimitKey } from "@/lib/security/request";

export async function sendEnquiry(_prev: EnquiryResult, formData: FormData): Promise<EnquiryResult> {
  const key = await rateLimitKey("enquiry");
  return submitEnquiry(formToObject(formData), key);
}
