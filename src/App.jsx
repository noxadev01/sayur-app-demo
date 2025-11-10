import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  // State untuk navigasi
  const [currentPage, setCurrentPage] = useState('dashboard-page');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // State untuk data aplikasi
  const [keranjang, setKeranjang] = useState([]);
  const [totalBayar, setTotalBayar] = useState(0);
  const [noTransaksi, setNoTransaksi] = useState(1);
  const [metodeBayar, setMetodeBayar] = useState('tunai');
  const [modalPembayaranOpen, setModalPembayaranOpen] = useState(false);
  const [strukOpen, setStrukOpen] = useState(false);
  const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [barcodeResult, setBarcodeResult] = useState('');

  // State untuk form input produk
  const [formProduk, setFormProduk] = useState({
    kodeBarcode: '',
    namaProduk: '',
    kategoriProduk: 'Sayuran Akar',
    hargaBeli: '',
    hargaJual: '',
    stokAwal: '',
    satuanProduk: 'kg',
    deskripsiProduk: ''
  });

  // State untuk form stok masuk
  const [formStokMasuk, setFormStokMasuk] = useState({
    produkMasuk: 'Wortel',
    jumlahMasuk: '',
    supplierMasuk: '',
    keteranganMasuk: ''
  });

  // State untuk form stok keluar
  const [formStokKeluar, setFormStokKeluar] = useState({
    produkKeluar: 'Wortel',
    jumlahKeluar: '',
    alasanKeluar: 'Penjualan',
    keteranganKeluar: ''
  });

  // State untuk transaksi
  const [transaksi, setTransaksi] = useState({
    pilihProduk: '',
    jumlahProduk: '',
    hargaSatuan: 'Rp 0'
  });

  // State untuk modal pembayaran
  const [modalBayar, setModalBayar] = useState({
    jumlahBayar: '',
    kembalian: ''
  });

  // State untuk struk
  const [strukData, setStrukData] = useState({
    noTransaksi: '',
    tanggal: '',
    kasir: 'Admin',
    items: [],
    subtotal: 0,
    pajak: 0,
    total: 0,
    bayar: 0,
    kembali: 0
  });

  // Data produk untuk transaksi
  const produkList = [
    { value: 'wortel', label: 'Wortel', harga: 15000, satuan: 'kg' },
    { value: 'bayam', label: 'Bayam', harga: 5000, satuan: 'ikat' },
    { value: 'kangkung', label: 'Kangkung', harga: 4000, satuan: 'ikat' },
    { value: 'cabai-merah', label: 'Cabai Merah', harga: 20000, satuan: 'kg' },
    { value: 'bawang-merah', label: 'Bawang Merah', harga: 18000, satuan: 'kg' }
  ];

  // Data produk untuk daftar produk
  const daftarProduk = [
    { nama: 'Wortel', kategori: 'Sayuran Akar', harga: 15000, stok: 25, satuan: 'kg', icon: 'carrot', color: 'green' },
    { nama: 'Bayam', kategori: 'Sayuran Daun', harga: 5000, stok: 18, satuan: 'ikat', icon: 'seedling', color: 'blue' },
    { nama: 'Cabai Merah', kategori: 'Sayuran Buah', harga: 20000, stok: 8, satuan: 'kg', icon: 'pepper-hot', color: 'red' }
  ];

  // Format angka ke Rupiah
  const formatRupiah = (angka) => {
    return parseInt(angka).toLocaleString('id-ID');
  };

  // Navigasi halaman
  const showPage = (page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  // Update harga satuan ketika produk dipilih di transaksi
  const handleProdukChange = (e) => {
    const selectedValue = e.target.value;
    setTransaksi({
      ...transaksi,
      pilihProduk: selectedValue,
      hargaSatuan: selectedValue ? `Rp ${formatRupiah(produkList.find(p => p.value === selectedValue)?.harga || 0)}` : 'Rp 0'
    });
  };

  // Tambah produk ke keranjang
  const tambahProdukKeKeranjang = () => {
    const { pilihProduk, jumlahProduk } = transaksi;

    if (!pilihProduk || !jumlahProduk || parseInt(jumlahProduk) < 1) {
      alert('Harap pilih produk dan isi jumlah yang valid!');
      return;
    }

    const produk = produkList.find(p => p.value === pilihProduk);
    if (!produk) return;

    const jumlah = parseInt(jumlahProduk);
    const total = produk.harga * jumlah;

    // Cek apakah produk sudah ada di keranjang
    const existingItemIndex = keranjang.findIndex(item => item.produk === pilihProduk);

    if (existingItemIndex >= 0) {
      const updatedKeranjang = [...keranjang];
      updatedKeranjang[existingItemIndex].jumlah += jumlah;
      updatedKeranjang[existingItemIndex].total = updatedKeranjang[existingItemIndex].jumlah * updatedKeranjang[existingItemIndex].harga;
      setKeranjang(updatedKeranjang);
    } else {
      setKeranjang([
        ...keranjang,
        {
          produk: pilihProduk,
          nama: produk.label,
          harga: produk.harga,
          jumlah,
          total,
          satuan: produk.satuan
        }
      ]);
    }

    // Reset form
    setTransaksi({
      ...transaksi,
      pilihProduk: '',
      jumlahProduk: '',
      hargaSatuan: 'Rp 0'
    });
  };

  // Hapus produk dari keranjang
  const hapusProdukDariKeranjang = (index) => {
    const updatedKeranjang = [...keranjang];
    updatedKeranjang.splice(index, 1);
    setKeranjang(updatedKeranjang);
  };

  // Update ringkasan pembayaran
  useEffect(() => {
    let subtotal = 0;
    keranjang.forEach(item => {
      subtotal += item.total;
    });

    const pajak = subtotal * 0.1;
    const total = subtotal + pajak;

    setTotalBayar(total);
  }, [keranjang]);

  // Reset transaksi
  const resetTransaksi = () => {
    if (window.confirm('Apakah Anda yakin ingin mereset transaksi?')) {
      setKeranjang([]);
      setTransaksi({
        pilihProduk: '',
        jumlahProduk: '',
        hargaSatuan: 'Rp 0'
      });
      setMetodeBayar('tunai');
    }
  };

  // Buka modal pembayaran
  const bukaModalPembayaran = () => {
    if (keranjang.length === 0) {
      alert('Belum ada produk ditambahkan!');
      return;
    }

    setModalBayar({
      jumlahBayar: '',
      kembalian: ''
    });
    setModalPembayaranOpen(true);
  };

  // Hitung kembalian
  const hitungKembalian = (e) => {
    const bayar = parseInt(e.target.value.replace(/\D/g, '')) || 0;
    const kembalian = bayar - totalBayar;

    setModalBayar({
      jumlahBayar: e.target.value,
      kembalian: kembalian >= 0 ? `Rp ${formatRupiah(kembalian)}` : 'Rp 0'
    });
  };

  // Selesai bayar dan cetak struk
  const selesaiBayar = () => {
    const bayar = parseInt(modalBayar.jumlahBayar.replace(/\D/g, '')) || 0;

    if (bayar < totalBayar) {
      alert('Jumlah bayar kurang!');
      return;
    }

    // Generate struk
    generateStruk(bayar);

    // Cetak struk
    setTimeout(() => {
      window.print();
    }, 500);

    // Reset transaksi
    setTimeout(() => {
      setKeranjang([]);
      setTransaksi({
        pilihProduk: '',
        jumlahProduk: '',
        hargaSatuan: 'Rp 0'
      });
      setModalPembayaranOpen(false);
      setNoTransaksi(prev => prev + 1);
    }, 1000);
  };

  // Generate struk
  const generateStruk = (bayar) => {
    const now = new Date();
    const tanggal = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    let subtotal = 0;
    const items = keranjang.map(item => {
      subtotal += item.total;
      return {
        nama: item.nama,
        jumlah: item.jumlah,
        satuan: item.satuan,
        total: item.total
      };
    });

    const pajak = subtotal * 0.1;
    const total = subtotal + pajak;
    const kembalian = bayar - total;

    setStrukData({
      noTransaksi: `TRX-${noTransaksi.toString().padStart(3, '0')}`,
      tanggal,
      kasir: 'Admin',
      items,
      subtotal,
      pajak,
      total,
      bayar,
      kembali: kembalian
    });

    setStrukOpen(true);
  };

  // Simpan produk baru
  const simpanProduk = () => {
    const { namaProduk, hargaBeli, hargaJual, stokAwal } = formProduk;

    if (!namaProduk || !hargaBeli || !hargaJual || !stokAwal) {
      alert('Harap isi semua field yang wajib diisi!');
      return;
    }

    alert(`Produk ${namaProduk} berhasil disimpan!\nKategori: ${formProduk.kategoriProduk}\nHarga Beli: ${hargaBeli}\nHarga Jual: ${hargaJual}\nStok: ${stokAwal} ${formProduk.satuanProduk}\nBarcode: ${formProduk.kodeBarcode}`);

    // Reset form
    setFormProduk({
      kodeBarcode: '',
      namaProduk: '',
      kategoriProduk: 'Sayuran Akar',
      hargaBeli: '',
      hargaJual: '',
      stokAwal: '',
      satuanProduk: 'kg',
      deskripsiProduk: ''
    });
  };

  // Simpan stok masuk
  const simpanStokMasuk = () => {
    const { produkMasuk, jumlahMasuk } = formStokMasuk;

    if (!produkMasuk || !jumlahMasuk) {
      alert('Harap pilih produk dan isi jumlah!');
      return;
    }

    alert(`Stok masuk berhasil disimpan!\nProduk: ${produkMasuk}\nJumlah: ${jumlahMasuk}\nSupplier: ${formStokMasuk.supplierMasuk}\nKeterangan: ${formStokMasuk.keteranganMasuk}`);

    // Reset form
    setFormStokMasuk({
      ...formStokMasuk,
      jumlahMasuk: '',
      supplierMasuk: '',
      keteranganMasuk: ''
    });
  };

  // Simpan stok keluar
  const simpanStokKeluar = () => {
    const { produkKeluar, jumlahKeluar } = formStokKeluar;

    if (!produkKeluar || !jumlahKeluar) {
      alert('Harap pilih produk dan isi jumlah!');
      return;
    }

    alert(`Stok keluar berhasil disimpan!\nProduk: ${produkKeluar}\nJumlah: ${jumlahKeluar}\nAlasan: ${formStokKeluar.alasanKeluar}\nKeterangan: ${formStokKeluar.keteranganKeluar}`);

    // Reset form
    setFormStokKeluar({
      ...formStokKeluar,
      jumlahKeluar: '',
      keteranganKeluar: ''
    });
  };

  // Barcode Scanner (simulasi)
  const bukaScanner = (targetField = null) => {
    setBarcodeScannerOpen(true);
    setScannerActive(true);
    setBarcodeResult('Arahkan kamera ke barcode produk');

    // Simulasi scan barcode setelah 2 detik
    setTimeout(() => {
      const code = '1234567890123';
      setBarcodeResult(`Barcode terdeteksi: ${code}`);

      if (targetField === 'transaksi') {
        setTransaksi({
          ...transaksi,
          pilihProduk: 'wortel',
          hargaSatuan: 'Rp 15,000'
        });
      } else if (targetField) {
        // Untuk form lainnya
        if (targetField === 'produk-masuk') {
          setFormStokMasuk({ ...formStokMasuk, produkMasuk: 'Wortel' });
        } else if (targetField === 'produk-keluar') {
          setFormStokKeluar({ ...formStokKeluar, produkKeluar: 'Wortel' });
        }
      } else {
        setFormProduk({ ...formProduk, kodeBarcode: code });
      }

      // Tutup scanner setelah berhasil scan
      setTimeout(() => {
        setBarcodeScannerOpen(false);
        setScannerActive(false);
      }, 1000);
    }, 2000);
  };

  // Render halaman berdasarkan state currentPage
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard-page':
        return (
          <div id="dashboard-page" className="page">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
              <p className="text-gray-600">Ringkasan performa toko sayuran Anda</p>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
              <div className="bg-white rounded-xl shadow p-4 md:p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-500 text-sm">Pendapatan Hari Ini</p>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 mt-1">Rp 1.25 Jt</h3>
                    <p className="text-green-500 text-sm mt-1"><i className="fas fa-arrow-up mr-1"></i> 12% dari kemarin</p>
                  </div>
                  <div className="bg-green-100 p-2 md:p-3 rounded-full">
                    <i className="fas fa-money-bill-wave text-green-600 text-lg md:text-xl"></i>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4 md:p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-500 text-sm">Total Transaksi</p>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 mt-1">28</h3>
                    <p className="text-green-500 text-sm mt-1"><i className="fas fa-arrow-up mr-1"></i> 5% dari kemarin</p>
                  </div>
                  <div className="bg-blue-100 p-2 md:p-3 rounded-full">
                    <i className="fas fa-receipt text-blue-600 text-lg md:text-xl"></i>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4 md:p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-500 text-sm">Produk Terjual</p>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 mt-1">142</h3>
                    <p className="text-green-500 text-sm mt-1"><i className="fas fa-arrow-up mr-1"></i> 8% dari kemarin</p>
                  </div>
                  <div className="bg-purple-100 p-2 md:p-3 rounded-full">
                    <i className="fas fa-shopping-basket text-purple-600 text-lg md:text-xl"></i>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4 md:p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-500 text-sm">Stok Rendah</p>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 mt-1">5</h3>
                    <p className="text-red-500 text-sm mt-1"><i className="fas fa-exclamation-triangle mr-1"></i> Perlu restok</p>
                  </div>
                  <div className="bg-red-100 p-2 md:p-3 rounded-full">
                    <i className="fas fa-box text-red-600 text-lg md:text-xl"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Grafik dan Tabel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
              {/* Grafik Penjualan */}
              <div className="bg-white rounded-xl shadow p-4 md:p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Grafik Penjualan 7 Hari Terakhir</h3>
                <div className="h-48 md:h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">Visualisasi grafik penjualan akan ditampilkan di sini</p>
                </div>
              </div>

              {/* Produk Terlaris */}
              <div className="bg-white rounded-xl shadow p-4 md:p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Produk Terlaris</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                        <i className="fas fa-carrot text-green-600"></i>
                      </div>
                      <div>
                        <p className="font-medium">Wortel</p>
                        <p className="text-sm text-gray-500">Terjual: 45 kg</p>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">Rp 675.000</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
                        <i className="fas fa-pepper-hot text-red-600"></i>
                      </div>
                      <div>
                        <p className="font-medium">Cabai Merah</p>
                        <p className="text-sm text-gray-500">Terjual: 28 kg</p>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">Rp 560.000</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <i className="fas fa-seedling text-blue-600"></i>
                      </div>
                      <div>
                        <p className="font-medium">Bayam</p>
                        <p className="text-sm text-gray-500">Terjual: 36 ikat</p>
                      </div>
                    </div>
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm">Rp 180.000</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'input-barang':
        return (
          <div id="input-barang" className="page">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Input Barang Baru</h2>
              <p className="text-gray-600">Tambahkan produk sayuran baru ke dalam sistem</p>
            </div>

            <div className="bg-white rounded-xl shadow mb-8">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Form Input Barang</h3>
              </div>
              <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kode Barcode</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={formProduk.kodeBarcode}
                        onChange={(e) => setFormProduk({ ...formProduk, kodeBarcode: e.target.value })}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                        placeholder="Kode barcode produk"
                      />
                      <button
                        onClick={() => bukaScanner()}
                        className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg"
                      >
                        <i className="fas fa-camera mr-2"></i> Scan
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
                    <input
                      type="text"
                      value={formProduk.namaProduk}
                      onChange={(e) => setFormProduk({ ...formProduk, namaProduk: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Nama produk"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                    <select
                      value={formProduk.kategoriProduk}
                      onChange={(e) => setFormProduk({ ...formProduk, kategoriProduk: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option>Sayuran Akar</option>
                      <option>Sayuran Daun</option>
                      <option>Sayuran Buah</option>
                      <option>Sayuran Batang</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Harga Beli</label>
                    <input
                      type="text"
                      value={formProduk.hargaBeli}
                      onChange={(e) => setFormProduk({ ...formProduk, hargaBeli: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Rp 0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Harga Jual</label>
                    <input
                      type="text"
                      value={formProduk.hargaJual}
                      onChange={(e) => setFormProduk({ ...formProduk, hargaJual: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="Rp 0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stok Awal</label>
                    <input
                      type="number"
                      value={formProduk.stokAwal}
                      onChange={(e) => setFormProduk({ ...formProduk, stokAwal: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Satuan</label>
                    <select
                      value={formProduk.satuanProduk}
                      onChange={(e) => setFormProduk({ ...formProduk, satuanProduk: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option>kg</option>
                      <option>ikat</option>
                      <option>buah</option>
                      <option>pack</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                    <textarea
                      value={formProduk.deskripsiProduk}
                      onChange={(e) => setFormProduk({ ...formProduk, deskripsiProduk: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      rows="3"
                      placeholder="Deskripsi produk"
                    ></textarea>
                  </div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={simpanProduk}
                    className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-lg font-medium"
                  >
                    <i className="fas fa-save mr-2"></i> Simpan Produk
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'transaksi':
        const subtotal = keranjang.reduce((sum, item) => sum + item.total, 0);
        const pajak = subtotal * 0.1;
        const total = subtotal + pajak;

        return (
          <div id="transaksi" className="page">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Transaksi Penjualan</h2>
              <p className="text-gray-600">Kelola transaksi penjualan sayuran</p>
            </div>

            <div className="bg-white rounded-xl shadow mb-6">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Tambah Produk</h3>
              </div>
              <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 mb-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Produk</label>
                    <div className="flex space-x-2">
                      <select
                        value={transaksi.pilihProduk}
                        onChange={handleProdukChange}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="">Pilih Produk</option>
                        {produkList.map(produk => (
                          <option key={produk.value} value={produk.value} data-harga={produk.harga}>
                            {produk.label}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => bukaScanner('transaksi')}
                        className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg"
                      >
                        <i className="fas fa-camera"></i>
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah</label>
                    <input
                      type="number"
                      value={transaksi.jumlahProduk}
                      onChange={(e) => setTransaksi({ ...transaksi, jumlahProduk: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="0"
                      min="1"
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Harga: <span id="harga-satuan">{transaksi.hargaSatuan}</span>
                  </div>
                  <button
                    onClick={tambahProdukKeKeranjang}
                    className="bg-primary hover:bg-primary-dark text-white py-2 px-4 rounded-lg"
                  >
                    <i className="fas fa-plus mr-2"></i> Tambah
                  </button>
                </div>
              </div>
            </div>

            {/* Daftar Produk yang Ditambahkan */}
            <div className="bg-white rounded-xl shadow mb-6">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Daftar Produk</h3>
              </div>
              <div className="p-4 md:p-6">
                <div id="daftar-produk" className="space-y-3">
                  {keranjang.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <i className="fas fa-shopping-cart text-4xl mb-2"></i>
                      <p>Belum ada produk ditambahkan</p>
                    </div>
                  ) : (
                    keranjang.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{item.nama}</div>
                          <div className="text-sm text-gray-600">
                            {item.jumlah} {item.satuan} × Rp {formatRupiah(item.harga)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">Rp {formatRupiah(item.total)}</div>
                          <button
                            onClick={() => hapusProdukDariKeranjang(index)}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Ringkasan Pembayaran */}
            <div className="bg-white rounded-xl shadow">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Ringkasan Pembayaran</h3>
              </div>
              <div className="p-4 md:p-6">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span id="subtotal" className="font-medium">Rp {formatRupiah(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pajak (10%):</span>
                    <span id="pajak" className="font-medium">Rp {formatRupiah(pajak)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-3">
                    <span>Total:</span>
                    <span id="total-bayar" className="text-primary">Rp {formatRupiah(total)}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      className={`metode-bayar-btn py-2 px-4 rounded-lg transition-colors ${metodeBayar === 'tunai'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 hover:bg-primary hover:text-white'
                        }`}
                      onClick={() => setMetodeBayar('tunai')}
                    >
                      <i className="fas fa-money-bill-wave mr-2"></i> Tunai
                    </button>
                    <button
                      className={`metode-bayar-btn py-2 px-4 rounded-lg transition-colors ${metodeBayar === 'qris'
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 hover:bg-primary hover:text-white'
                        }`}
                      onClick={() => setMetodeBayar('qris')}
                    >
                      <i className="fas fa-qrcode mr-2"></i> QRIS
                    </button>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={resetTransaksi}
                    className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-lg font-medium"
                  >
                    <i className="fas fa-times mr-2"></i> Reset
                  </button>
                  <button
                    onClick={bukaModalPembayaran}
                    className="flex-1 bg-secondary hover:bg-secondary-light text-white py-3 rounded-lg font-medium text-lg"
                  >
                    <i className="fas fa-credit-card mr-2"></i> Bayar
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'stok':
        return (
          <div id="stok" className="page">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Update Stok Produk</h2>
              <p className="text-gray-600">Keluar masuk stok produk sayuran</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              {/* Stok Masuk */}
              <div className="bg-white rounded-xl shadow">
                <div className="p-4 md:p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800">Stok Masuk</h3>
                </div>
                <div className="p-4 md:p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Produk</label>
                      <div className="flex space-x-2">
                        <select
                          value={formStokMasuk.produkMasuk}
                          onChange={(e) => setFormStokMasuk({ ...formStokMasuk, produkMasuk: e.target.value })}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                        >
                          <option>Wortel</option>
                          <option>Bayam</option>
                          <option>Kangkung</option>
                        </select>
                        <button
                          onClick={() => bukaScanner('produk-masuk')}
                          className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg"
                        >
                          <i className="fas fa-camera"></i>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah</label>
                      <input
                        type="number"
                        value={formStokMasuk.jumlahMasuk}
                        onChange={(e) => setFormStokMasuk({ ...formStokMasuk, jumlahMasuk: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                      <input
                        type="text"
                        value={formStokMasuk.supplierMasuk}
                        onChange={(e) => setFormStokMasuk({ ...formStokMasuk, supplierMasuk: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        placeholder="Nama supplier"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                      <textarea
                        value={formStokMasuk.keteranganMasuk}
                        onChange={(e) => setFormStokMasuk({ ...formStokMasuk, keteranganMasuk: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        rows="3"
                        placeholder="Catatan stok masuk"
                      ></textarea>
                    </div>
                    <button
                      onClick={simpanStokMasuk}
                      className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg"
                    >
                      <i className="fas fa-arrow-down mr-2"></i> Simpan Stok Masuk
                    </button>
                  </div>
                </div>
              </div>

              {/* Stok Keluar */}
              <div className="bg-white rounded-xl shadow">
                <div className="p-4 md:p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800">Stok Keluar</h3>
                </div>
                <div className="p-4 md:p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Produk</label>
                      <div className="flex space-x-2">
                        <select
                          value={formStokKeluar.produkKeluar}
                          onChange={(e) => setFormStokKeluar({ ...formStokKeluar, produkKeluar: e.target.value })}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                        >
                          <option>Wortel</option>
                          <option>Bayam</option>
                          <option>Kangkung</option>
                        </select>
                        <button
                          onClick={() => bukaScanner('produk-keluar')}
                          className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg"
                        >
                          <i className="fas fa-camera"></i>
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah</label>
                      <input
                        type="number"
                        value={formStokKeluar.jumlahKeluar}
                        onChange={(e) => setFormStokKeluar({ ...formStokKeluar, jumlahKeluar: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Alasan</label>
                      <select
                        value={formStokKeluar.alasanKeluar}
                        onChange={(e) => setFormStokKeluar({ ...formStokKeluar, alasanKeluar: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      >
                        <option>Penjualan</option>
                        <option>Rusak</option>
                        <option>Kadaluarsa</option>
                        <option>Sample</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                      <textarea
                        value={formStokKeluar.keteranganKeluar}
                        onChange={(e) => setFormStokKeluar({ ...formStokKeluar, keteranganKeluar: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                        rows="3"
                        placeholder="Catatan stok keluar"
                      ></textarea>
                    </div>
                    <button
                      onClick={simpanStokKeluar}
                      className="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg"
                    >
                      <i className="fas fa-arrow-up mr-2"></i> Simpan Stok Keluar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'produk':
        return (
          <div id="produk" className="page">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Daftar Produk</h2>
              <p className="text-gray-600">Lihat stok produk sayuran yang tersedia</p>
            </div>

            <div className="bg-white rounded-xl shadow">
              <div className="p-4 md:p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center space-y-3 md:space-y-0">
                <h3 className="text-lg font-semibold text-gray-800">Semua Produk</h3>
                <div className="flex space-x-2 w-full md:w-auto">
                  <input type="text" placeholder="Cari produk..." className="flex-1 md:w-64 px-4 py-2 border border-gray-300 rounded-lg" />
                  <button className="bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg">
                    <i className="fas fa-search"></i>
                  </button>
                </div>
              </div>
              <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {daftarProduk.map((produk, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className={`w-10 h-10 md:w-12 md:h-12 bg-${produk.color}-100 rounded-lg flex items-center justify-center`}>
                          <i className={`fas fa-${produk.icon} text-${produk.color}-600 text-lg md:text-xl`}></i>
                        </div>
                        <span className={`bg-${produk.stok < 10 ? 'yellow' : 'green'}-100 text-${produk.stok < 10 ? 'yellow' : 'green'}-800 px-2 py-1 rounded-full text-sm`}>
                          {produk.stok} {produk.satuan}
                        </span>
                      </div>
                      <h4 className="font-semibold text-gray-800 text-lg">{produk.nama}</h4>
                      <p className="text-gray-600 text-sm mb-2">{produk.kategori}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-primary font-bold">Rp {formatRupiah(produk.harga)}/{produk.satuan}</span>
                        <span className="text-gray-500 text-sm">Stok: {produk.stok} {produk.satuan}</span>
                      </div>
                      <div className="mt-3 text-xs text-gray-500">
                        <i className="fas fa-info-circle mr-1"></i> Update: 2 jam lalu
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'laporan':
        return (
          <div id="laporan" className="page">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Laporan Penjualan</h2>
              <p className="text-gray-600">Analisis laporan penjualan harian, mingguan, dan bulanan</p>
            </div>

            <div className="bg-white rounded-xl shadow mb-6 md:mb-8">
              <div className="p-4 md:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Filter Laporan</h3>
              </div>
              <div className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Periode</label>
                    <select className="w-full px-4 py-2 border border-gray-300 rounded-lg">
                      <option>Hari Ini</option>
                      <option>Minggu Ini</option>
                      <option>Bulan Ini</option>
                      <option>Kustom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
                    <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
                    <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
                  </div>
                  <div className="flex items-end">
                    <button className="w-full bg-primary hover:bg-primary-dark text-white py-2 px-4 rounded-lg">
                      <i className="fas fa-filter mr-2"></i> Filter
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow">
              <div className="p-4 md:p-6 border-b border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center space-y-3 md:space-y-0">
                <h3 className="text-lg font-semibold text-gray-800">Laporan Penjualan</h3>
                <div className="flex space-x-2">
                  <button className="bg-green-500 hover:bg-green-600 text-white px-3 md:px-4 py-2 rounded-lg text-sm md:text-base">
                    <i className="fas fa-download mr-2"></i> PDF
                  </button>
                  <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 md:px-4 py-2 rounded-lg text-sm md:text-base">
                    <i className="fas fa-file-excel mr-2"></i> Excel
                  </button>
                </div>
              </div>
              <div className="p-4 md:p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                        <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Transaksi</th>
                        <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pendapatan Kotor</th>
                        <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pendapatan Bersih</th>
                        <th className="px-2 md:px-4 py-2 md:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      <tr>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">15 Nov 2023</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">28</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">Rp 1.250.000</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">Rp 1.125.000</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">Rp 375.000</td>
                      </tr>
                      <tr>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">14 Nov 2023</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">32</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">Rp 1.420.000</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">Rp 1.278.000</td>
                        <td className="px-2 md:px-4 py-2 md:py-3 text-sm">Rp 426.000</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="App min-h-screen bg-gray-50">
      {/* Dashboard */}
      <div id="dashboard" className="min-h-screen bg-gray-50">
        {/* Mobile Header */}
        <div className="mobile-header bg-white shadow-sm p-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <i className="fas fa-leaf text-primary text-2xl mr-3"></i>
              <h1 className="text-xl font-bold text-gray-800">FreshVeggies</h1>
            </div>
            <button
              id="mobile-menu-toggle"
              className="text-gray-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <i className="fas fa-bars text-xl"></i>
            </button>
          </div>

          {/* Mobile Navigation Menu */}
          <div id="mobile-nav-menu" className={`mt-4 bg-white rounded-lg shadow-lg p-4 ${mobileMenuOpen ? '' : 'hidden'}`}>
            <div className="grid grid-cols-2 gap-3">
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('dashboard-page'); }}
                className={`mobile-nav-btn flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${currentPage === 'dashboard-page'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 hover:bg-primary hover:text-white'
                  }`}
              >
                <i className="fas fa-chart-line text-lg mb-1"></i>
                <span className="text-xs font-medium">Dashboard</span>
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('input-barang'); }}
                className={`mobile-nav-btn flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${currentPage === 'input-barang'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 hover:bg-primary hover:text-white'
                  }`}
              >
                <i className="fas fa-plus-circle text-lg mb-1"></i>
                <span className="text-xs font-medium">Input Barang</span>
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('transaksi'); }}
                className={`mobile-nav-btn flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${currentPage === 'transaksi'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 hover:bg-primary hover:text-white'
                  }`}
              >
                <i className="fas fa-shopping-cart text-lg mb-1"></i>
                <span className="text-xs font-medium">Transaksi</span>
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('stok'); }}
                className={`mobile-nav-btn flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${currentPage === 'stok'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 hover:bg-primary hover:text-white'
                  }`}
              >
                <i className="fas fa-boxes text-lg mb-1"></i>
                <span className="text-xs font-medium">Stok</span>
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('produk'); }}
                className={`mobile-nav-btn flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${currentPage === 'produk'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 hover:bg-primary hover:text-white'
                  }`}
              >
                <i className="fas fa-list text-lg mb-1"></i>
                <span className="text-xs font-medium">Produk</span>
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('laporan'); }}
                className={`mobile-nav-btn flex flex-col items-center justify-center p-3 rounded-lg transition-colors ${currentPage === 'laporan'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 hover:bg-primary hover:text-white'
                  }`}
              >
                <i className="fas fa-file-alt text-lg mb-1"></i>
                <span className="text-xs font-medium">Laporan</span>
              </a>
            </div>
          </div>
        </div>

        {/* Desktop Header */}
        <header className="desktop-header bg-white shadow-sm">
          <div className="flex justify-between items-center px-6 py-4">
            <div className="flex items-center">
              <i className="fas fa-leaf text-primary text-2xl mr-3"></i>
              <h1 className="text-xl font-bold text-gray-800">FreshVeggies</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button id="notif-btn" className="relative p-2 text-gray-600 hover:text-primary">
                  <i className="fas fa-bell text-xl"></i>
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">3</span>
                </button>
              </div>
              <span className="text-gray-700">Halo, Pengguna</span>
            </div>
          </div>
        </header>

        <div className="flex flex-col md:flex-row min-h-screen">
          {/* Desktop Sidebar */}
          <aside className="desktop-menu w-64 bg-primary-dark text-white p-4">
            <nav className="space-y-2 mt-6">
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('dashboard-page'); }}
                className={`menu flex items-center px-4 py-3 rounded-lg font-medium ${currentPage === 'dashboard-page'
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary'
                  }`}
              >
                <i className="fas fa-chart-line mr-3"></i> Dashboard
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('input-barang'); }}
                className={`menu flex items-center px-4 py-3 rounded-lg transition duration-200 ${currentPage === 'input-barang'
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary'
                  }`}
              >
                <i className="fas fa-plus-circle mr-3"></i> Input Barang
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('transaksi'); }}
                className={`menu flex items-center px-4 py-3 rounded-lg transition duration-200 ${currentPage === 'transaksi'
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary'
                  }`}
              >
                <i className="fas fa-shopping-cart mr-3"></i> Transaksi Penjualan
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('stok'); }}
                className={`menu flex items-center px-4 py-3 rounded-lg transition duration-200 ${currentPage === 'stok'
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary'
                  }`}
              >
                <i className="fas fa-boxes mr-3"></i> Update Stok
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('produk'); }}
                className={`menu flex items-center px-4 py-3 rounded-lg transition duration-200 ${currentPage === 'produk'
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary'
                  }`}
              >
                <i className="fas fa-list mr-3"></i> Daftar Produk
              </a>
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); showPage('laporan'); }}
                className={`menu flex items-center px-4 py-3 rounded-lg transition duration-200 ${currentPage === 'laporan'
                    ? 'bg-primary text-white'
                    : 'hover:bg-primary'
                  }`}
              >
                <i className="fas fa-file-alt mr-3"></i> Laporan
              </a>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 p-4 md:p-6">
            {renderPage()}
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="mobile-bottom-nav">
          <div className="flex justify-around">
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); showPage('dashboard-page'); }}
              className={`mobile-nav flex flex-col items-center ${currentPage === 'dashboard-page' ? 'text-primary' : 'text-gray-600'
                }`}
            >
              <i className="fas fa-chart-line mb-1"></i>
              <span className="text-xs">Dashboard</span>
            </a>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); showPage('transaksi'); }}
              className={`mobile-nav flex flex-col items-center ${currentPage === 'transaksi' ? 'text-primary' : 'text-gray-600'
                }`}
            >
              <i className="fas fa-shopping-cart mb-1"></i>
              <span className="text-xs">Transaksi</span>
            </a>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); showPage('produk'); }}
              className={`mobile-nav flex flex-col items-center ${currentPage === 'produk' ? 'text-primary' : 'text-gray-600'
                }`}
            >
              <i className="fas fa-list mb-1"></i>
              <span className="text-xs">Produk</span>
            </a>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); showPage('stok'); }}
              className={`mobile-nav flex flex-col items-center ${currentPage === 'stok' ? 'text-primary' : 'text-gray-600'
                }`}
            >
              <i className="fas fa-boxes mb-1"></i>
              <span className="text-xs">Stok</span>
            </a>
          </div>
        </div>
      </div>

      {/* Modal Pembayaran */}
      {modalPembayaranOpen && (
        <div id="modal-pembayaran" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl overflow-hidden w-full max-w-md mx-4 animate-popup">
            <div className="bg-gradient-to-r from-primary to-primary-dark text-white p-6 text-center">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-credit-card text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold">Pembayaran</h3>
              <p className="text-white text-opacity-90">Selesaikan transaksi Anda</p>
            </div>

            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-600">Total Bayar:</span>
                  <span id="modal-total-bayar" className="text-xl font-bold text-primary">Rp {formatRupiah(totalBayar)}</span>
                </div>

                <div className="space-y-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Jumlah Bayar</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-gray-500">Rp</span>
                      <input
                        type="text"
                        value={modalBayar.jumlahBayar}
                        onChange={hitungKembalian}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Kembalian</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-gray-500">Rp</span>
                      <input
                        type="text"
                        value={modalBayar.kembalian}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="0"
                        readOnly
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setModalPembayaranOpen(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={selesaiBayar}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary-dark text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all"
                >
                  <i className="fas fa-check mr-2"></i> Bayar & Cetak
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scanner Barcode */}
      {barcodeScannerOpen && (
        <div id="barcode-scanner-container" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow w-full max-w-md mx-4">
            <div className="p-4 md:p-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Scanner Barcode</h3>
              <button
                onClick={() => {
                  setBarcodeScannerOpen(false);
                  setScannerActive(false);
                }}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
              >
                <i className="fas fa-times mr-2"></i> Tutup
              </button>
            </div>
            <div className="p-4 md:p-6">
              <div id="barcode-scanner" className="scanner-active h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                {scannerActive ? (
                  <div className="text-center">
                    <i className="fas fa-camera text-4xl text-gray-500 mb-2"></i>
                    <p className="text-gray-600">Memindai barcode...</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <i className="fas fa-camera text-4xl text-gray-500 mb-2"></i>
                    <p className="text-gray-600">Scanner siap</p>
                  </div>
                )}
              </div>
              <div className="mt-4 text-center">
                <p className="text-gray-600">Arahkan kamera ke barcode produk</p>
                <p id="barcode-result" className="text-green-600 font-medium mt-2">{barcodeResult}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Struk */}
      {strukOpen && (
        <div id="struk-container" className="fixed inset-0 bg-white z-50 overflow-auto">
          <div className="struk">
            <div className="struk-header">
              <h2>FreshVeggies</h2>
              <p>Toko Sayuran Segar</p>
              <p>Jl. Sayuran No. 123, Cipanas</p>
              <p>Telp: (021) 123-4567</p>
            </div>

            <div className="struk-info">
              <div className="struk-item">
                <span>No. Transaksi:</span>
                <span id="struk-no-transaksi">{strukData.noTransaksi}</span>
              </div>
              <div className="struk-item">
                <span>Tanggal:</span>
                <span id="struk-tanggal">{strukData.tanggal}</span>
              </div>
              <div className="struk-item">
                <span>Kasir:</span>
                <span id="struk-kasir">{strukData.kasir}</span>
              </div>
            </div>

            <div className="struk-items mt-4">
              <div className="struk-item font-bold">
                <span>Item</span>
                <span>Total</span>
              </div>
              <div id="struk-items-list">
                {strukData.items.map((item, index) => (
                  <div key={index} className="struk-item">
                    <span>{item.nama} ({item.jumlah} {item.satuan})</span>
                    <span>Rp {formatRupiah(item.total)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="struk-total">
              <div className="struk-item">
                <span>Subtotal:</span>
                <span id="struk-subtotal">Rp {formatRupiah(strukData.subtotal)}</span>
              </div>
              <div className="struk-item">
                <span>Pajak (10%):</span>
                <span id="struk-pajak">Rp {formatRupiah(strukData.pajak)}</span>
              </div>
              <div className="struk-item">
                <span>Total:</span>
                <span id="struk-total">Rp {formatRupiah(strukData.total)}</span>
              </div>
              <div className="struk-item">
                <span>Bayar:</span>
                <span id="struk-bayar">Rp {formatRupiah(strukData.bayar)}</span>
              </div>
              <div className="struk-item">
                <span>Kembali:</span>
                <span id="struk-kembali">Rp {formatRupiah(strukData.kembali)}</span>
              </div>
            </div>

            <div className="struk-footer">
              <p>Terima kasih atas kunjungan Anda</p>
              <p>*** Barang yang sudah dibeli tidak dapat ditukar ***</p>
            </div>

            <div className="mt-4 text-center no-print">
              <button
                onClick={() => setStrukOpen(false)}
                className="bg-primary hover:bg-primary-dark text-white px-6 py-2 rounded-lg"
              >
                Tutup Struk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;