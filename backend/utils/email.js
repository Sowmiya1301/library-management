import nodemailer from "nodemailer";

const sendRentalEmail = async (user, order) => {
  //create a gmail using EMAIL_PASS and EMAIL_USER
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  //convert readable
  const lines = order.items
    .map((i) => `- ${i.title} (${i.format}) x ${i.quantity}`)
    .join("\n");

  await transporter.sendMail({
    //sender email
    from: process.env.EMAIL_USER,
    to: user.email,
    subject: `Rental confirmed - Order ${order._id}`,
    text: `Hi ${user.name},

Your rental is confirmed.

Order ID: ${order._id}
${lines}

Total fee: Rs. ${order.totalFee}
Rental date: ${order.orderDate.toDateString()}
Due date: ${order.dueDate.toDateString()}`,
  });
};

export default sendRentalEmail;
