"use client";

import logoimg from "@/assets/vegetables.png";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Swal from "sweetalert2";
import { supabase } from "@/services/supabaseClient";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter();

  // สร้าง state เพื่อจัดการกับข้อมูลใน component
  const [title, setTitle] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [foodImageFile, setFoodImageFile] = useState<File | null>(null); // เก็บตัวรูปที่เลือก
  const [imagePreview, setImagePreview] = useState<string | null>(null); // เก็บที่อยู่ของรูปที่จะแสดง

  // ฟังก์ชันเลือกรูป และแสดงรูป
  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      setFoodImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // ฟังก์ชันบันทึกข้อมูล
  const handleSaveClick = async () => {
    const priceNumber = Number(price);

    // ตรวจสอบข้อมูลเบื้องต้น
    if (
      title.trim() === "" ||
      location.trim() === "" ||
      price === "" ||
      isNaN(priceNumber) ||
      foodImageFile === null
    ) {
      Swal.fire({
        title: "คำเตือน",
        text: "กรุณาตรวจสอบข้อมูลและเลือกรูปภาพให้ครบถ้วน",
        icon: "warning",
      });
      return;
    }

    // แสดง Loading ระหว่างทำงาน
    Swal.fire({
      title: "กำลังบันทึกข้อมูล...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      // 1. อัปโหลดรูปไปยัง storage:bucket(kinkun_bk)
      const fileExt = foodImageFile.name.split(".").pop();
      const new_file_name = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data: uploadData, error: error1 } = await supabase.storage
        .from("kinkun_bk")
        .upload(new_file_name, foodImageFile, {
          cacheControl: "3600",
          upsert: true, // อนุญาตให้เขียนทับไฟล์เดิมได้
        });

      if (error1) {
        console.error("Storage Error:", error1);
        throw new Error(`อัปโหลดรูปไม่สำเร็จ: ${error1.message}`);
      }

      // 2. ไปเอา image url ของรูปที่อัปโหลด
      const { data: urlData } = supabase.storage
        .from("kinkun_bk")
        .getPublicUrl(new_file_name);

      const food_image_url = urlData.publicUrl;

      // 3. บันทึกข้อมูลไปยัง database:table(kinkun_tb)
      const { error: error2 } = await supabase.from("kinkun_tb").insert({
        food_name: title,
        food_where: location,
        food_pay: priceNumber,
        food_image_url: food_image_url,
      });

      if (error2) {
        console.error("Database Error:", error2);
        throw new Error(`บันทึกข้อมูลไม่สำเร็จ: ${error2.message}`);
      }

      // ปิด Loading และแจ้งเตือนสำเร็จ
      Swal.close();
      await Swal.fire({
        title: "ผลการทำงาน",
        text: "บันทึกข้อมูลเรียบร้อย",
        icon: "success",
        confirmButtonText: "ตกลง",
      });

      // แล้วย้อนกลับไปหน้า /showallkinkun
      router.push("/showallkinkun");

    } catch (error: any) {
      console.error("Catch Error:", error);
      Swal.fire({
        title: "เกิดข้อผิดพลาด",
        text: error.message || "กรุณาลองใหม่อีกครั้ง",
        icon: "error",
        confirmButtonText: "ตกลง",
      });
    }
  };

  return (
    <div className="w-3/5 mt-20 p-10 shadow-xl mx-auto mb-10 border border-gray-400 rounded-xl flex flex-col justify-center items-center">
      <h1 className="text-xl font-bold text-blue-700">Kinkun APP (Supabase)</h1>
      <h1 className="text-xl font-bold text-blue-700">เพิ่มข้อมูลการกิน</h1>
      
      <Image
        className="mt-5"
        src={logoimg}
        alt="logo"
        width={100}
        height={100}
      />

      <div className="w-full flex flex-col mt-5">
        <h1>ชื่อเมนูอาหาร</h1>
        <input
          type="text"
          placeholder="เช่น Pizza, KFC,..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="p-2 border border-gray-700 rounded mt-1 mb-2"
        />
        <h1>สถานที่</h1>
        <input
          type="text"
          placeholder="เช่น KFC, The Pizza Company,..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="p-2 border border-gray-700 rounded mt-1 mb-2"
        />
        <h1>ราคา(บาท)</h1>
        <input
          type="number"
          placeholder="เช่น 100, 150.00,..."
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="p-2 border border-gray-700 rounded mt-1 mb-2"
        />
      </div>

      <div className="w-full flex flex-col mt-5">
        <h1>รูปอาหาร</h1>
        <input
          id="selectImage"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleSelectImage}
        />
        <label
          htmlFor="selectImage"
          className="px-4 py-2 bg-blue-600 text-white rounded mt-1 mb-2 w-32 text-center cursor-pointer hover:bg-blue-700 transition"
        >
          เลือกรูป
        </label>
        
        {imagePreview && (
          <div className="mt-2 border rounded p-1">
            <Image
              src={imagePreview}
              alt="preview"
              width={150}
              height={150}
              className="object-cover rounded"
            />
          </div>
        )}
      </div>

      <button
        onClick={handleSaveClick}
        className="w-full px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded mt-5 cursor-pointer font-bold transition"
      >
        บันทึกข้อมูลการกิน
      </button>

      <Link href={"/showallkinkun"} className="mt-3 text-blue-500 hover:underline">
        กลับไปหน้าแสดงข้อมูลการกิน
      </Link>
    </div>
  );
}