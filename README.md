# samathi101-approval MCP Server (WSL + Docker)

ระบบสำหรับช่วยอนุมัตินักศึกษาในเวป `samathi101.com` โดยใช้ AI ผ่านมาตรฐาน MCP

## การตั้งค่า (Setup)

เนื่องจากระบบต้องใช้การล็อคอินด้วย Google Account เราจะใช้วิธีการล็อคอินครั้งแรกบนเครื่องหลัก (WSL/Windows) แล้วใช้ Docker รันระบบต่อ

### 1. ล็อคอินครั้งแรก (First-time Login)
รันคำสั่งนี้บน WSL เพื่อเปิดบราวเซอร์และล็อคอิน:
```bash
npm install
npm run build
npm run login
```
*หลังจากล็อคอินเสร็จให้ปิดบราวเซอร์ ข้อมูลจะถูกเก็บไว้ที่ `./user_data`*

### 2. รันด้วย Docker Compose
ใช้คำสั่งนี้เพื่อเริ่มระบบในรูปแบบ Container:
```bash
docker-compose up --build -d
```

### 3. การใช้งานกับ AI Client
ตั้งค่า MCP Server ใน Claude Desktop หรือโปรแกรมที่รองรับ:
```json
{
  "mcpServers": {
    "samathi101-approval": {
      "command": "docker",
      "args": ["exec", "-i", "triple-star-samathi101-approval-1", "node", "build/index.js"]
    }
  }
}
```

## สิ่งที่ต้องแก้ไข (TODO)
ขณะนี้โค้ดยังเป็นโครงสร้างพื้นฐาน คุณจำเป็นต้องแก้ไขไฟล์ `src/index.ts` เพื่อระบุ:
1. `APPROVAL_URL`: URL หน้าอนุมัติของสาขา 9
2. ตรรกะในการดึงรายชื่อและกดปุ่มอนุมัติ (ในฟังก์ชัน `handleListPending` และ `handleApproveStudent`)
