import ExcelJS from "exceljs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { supabase } from "../lib/supabase";



async function getInvoiceData(invoiceId: number) {

  const { data, error } = await supabase
    .from("invoices")
    .select(`
      *,
      orders (
        customers (
          customer_name,
          company_name,
          country,
          whatsapp,
          email
        )
      ),
      invoice_items (
        id,
        quantity,
        price,
        products (
          model_number,
          name
        )
      )
    `)
    .eq("id", invoiceId)
    .single();



  if (error) {
    throw error;
  }


  return data;

}






export async function exportInvoiceExcel(invoiceId: number) {


  const invoice = await getInvoiceData(invoiceId);



  const workbook = new ExcelJS.Workbook();

  const sheet = workbook.addWorksheet("Invoice");



  sheet.addRow([
    "SALMARK Wholesale Jewelry & Accessories"
  ]);


  sheet.addRow([
    "Invoice Number",
    invoice.invoice_number
  ]);


  sheet.addRow([
    "Customer",
    invoice.orders?.customers?.customer_name
  ]);


  sheet.addRow([
    "Country",
    invoice.orders?.customers?.country
  ]);



  sheet.addRow([]);



  sheet.addRow([
    "Model",
    "Product",
    "Quantity",
    "Price"
  ]);




  invoice.invoice_items.forEach((item:any)=>{


    sheet.addRow([

      item.products?.model_number,

      item.products?.name,

      item.quantity,

      item.price

    ]);

  });




  sheet.addRow([]);


  sheet.addRow([
    "Subtotal",
    invoice.subtotal
  ]);


  sheet.addRow([
    "Shipping",
    invoice.shipping_cost
  ]);



  sheet.addRow([
    "Total",
    invoice.total
  ]);





  sheet.columns.forEach((column)=>{

    column.width = 20;

  });





  const buffer = await workbook.xlsx.writeBuffer();



  const blob = new Blob(
    [buffer],
    {
      type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }
  );



  const url = URL.createObjectURL(blob);



  const link = document.createElement("a");

  link.href = url;

  link.download =
    `${invoice.invoice_number}.xlsx`;


  link.click();



}








export async function exportInvoicePDF(invoiceId: number) {


  const invoice = await getInvoiceData(invoiceId);



  const doc = new jsPDF();



  doc.setFontSize(18);

  doc.text(
    "SALMARK Wholesale Jewelry & Accessories",
    15,
    20
  );



  doc.setFontSize(12);


  doc.text(
    `Invoice: ${invoice.invoice_number}`,
    15,
    35
  );



  doc.text(
    `Customer: ${invoice.orders?.customers?.customer_name}`,
    15,
    45
  );



  const rows = invoice.invoice_items.map((item:any)=>[

    item.products?.model_number,

    item.products?.name,

    item.quantity,

    `$${item.price}`

  ]);




  autoTable(doc, {

    startY: 60,

    head: [
      [
        "Model",
        "Product",
        "Qty",
        "Price"
      ]
    ],

    body: rows

  });





  doc.text(
    `Total: $${invoice.total}`,
    15,
    150
  );



  doc.save(
    `${invoice.invoice_number}.pdf`
  );


}