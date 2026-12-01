package com.evcharging.EVCharging.service;
import com.evcharging.EVCharging.entity.Payment;
import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;
import java.util.*;
@Service
public class InvoicePdfService {
 private String esc(String s){return s.replace("\\","\\\\").replace("(","\\(").replace(")","\\)").replaceAll("[^\\x20-\\x7E]","?");}
 public byte[] create(Payment p){
  String subject=p.getBooking()!=null?"Booking #"+p.getBooking().getId():"Charging session #"+p.getSession().getId();
  String station=p.getBooking()!=null?p.getBooking().getStation().getName():p.getSession().getStation().getName();
  String status=p.getStatus().name().equals("PENDING")?"PAYMENT DUE (CASH)":"PAID - SIMULATED";
  List<String> lines=List.of("VOLTWAY - TAX INVOICE / PAYMENT RECEIPT","Invoice: VW-"+p.getId(),"Customer: "+p.getCustomer().getName(),"Email: "+p.getCustomer().getEmail(),subject,"Station: "+station,"Payment method: "+p.getMethod(),"Transaction reference: "+p.getTransactionReference(),"Amount: INR "+String.format(Locale.US,"%.2f",p.getAmount()),"Payment status: "+status,"Date: "+p.getPaidAt());
  StringBuilder stream=new StringBuilder("BT /F1 18 Tf 50 790 Td (").append(esc(lines.get(0))).append(") Tj /F1 11 Tf ");
  for(int i=1;i<lines.size();i++)stream.append("0 -28 Td (").append(esc(lines.get(i))).append(") Tj ");
  stream.append("0 -55 Td (Thank you for choosing VoltWay. This is a simulated academic invoice.) Tj ET");
  byte[] content=stream.toString().getBytes(StandardCharsets.US_ASCII);
  List<byte[]> objs=new ArrayList<>();
  objs.add("<< /Type /Catalog /Pages 2 0 R >>".getBytes(StandardCharsets.US_ASCII));
  objs.add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>".getBytes(StandardCharsets.US_ASCII));
  objs.add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>".getBytes(StandardCharsets.US_ASCII));
  objs.add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>".getBytes(StandardCharsets.US_ASCII));
  byte[] prefix=("<< /Length "+content.length+" >>\nstream\n").getBytes(StandardCharsets.US_ASCII), suffix="\nendstream".getBytes(StandardCharsets.US_ASCII);
  byte[] obj5=new byte[prefix.length+content.length+suffix.length];System.arraycopy(prefix,0,obj5,0,prefix.length);System.arraycopy(content,0,obj5,prefix.length,content.length);System.arraycopy(suffix,0,obj5,prefix.length+content.length,suffix.length);objs.add(obj5);
  java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();try{
   out.write("%PDF-1.4\n".getBytes(StandardCharsets.US_ASCII));List<Integer> offsets=new ArrayList<>();
   for(int i=0;i<objs.size();i++){offsets.add(out.size());out.write((i+1+" 0 obj\n").getBytes(StandardCharsets.US_ASCII));out.write(objs.get(i));out.write("\nendobj\n".getBytes(StandardCharsets.US_ASCII));}
   int xref=out.size();out.write(("xref\n0 "+(objs.size()+1)+"\n0000000000 65535 f \n").getBytes(StandardCharsets.US_ASCII));
   for(int off:offsets)out.write(String.format(Locale.US,"%010d 00000 n \n",off).getBytes(StandardCharsets.US_ASCII));
   out.write(("trailer << /Size "+(objs.size()+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF").getBytes(StandardCharsets.US_ASCII));return out.toByteArray();
  }catch(Exception e){throw new IllegalStateException("Could not generate invoice",e);}
 }
}
