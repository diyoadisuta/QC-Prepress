import re
import xmlrpc.client
from typing import Any, Dict, List, Optional, Tuple

from backend.config import get_env, load_env_file

load_env_file()


def _clean_m2o_name(val: Any) -> str:
    """Extracts display name from an Odoo many2one tuple/list `[id, name]`."""
    if isinstance(val, (list, tuple)) and len(val) >= 2:
        return str(val[1] or "").strip()
    if isinstance(val, str):
        return val.strip()
    return ""


def _parse_cm_dimensions_to_mm(raw_str: str, default_w: float, default_h: float) -> Tuple[float, float]:
    """
    Parses an Odoo dimension string in cm (e.g. '53 x 74 cm', '22,9 x 11 cm',
    or 3D '5.6 x 2.25 x 9.25 cm') into (width_mm, height_mm).
    """
    if not raw_str:
        return default_w, default_h
    s = str(raw_str).strip()
    nums = [
        float(x.replace(",", "."))
        for x in re.findall(r"\d+(?:[.,]\d+)?", s)
    ]
    if not nums:
        return default_w, default_h

    # Heuristic: if numbers are <= 150, they are in cm (multiply by 10 to get mm)
    mult = 10.0 if max(nums) <= 150.0 else 1.0
    if len(nums) >= 3:
        # 3D box P x L x T (e.g. 5.6 x 2.25 x 9.25 cm):
        # Use main face width (P) and height (T), or unfolded width if appropriate
        p, l, t = nums[0], nums[1], nums[2]
        w_mm = round(p * mult, 1)
        h_mm = round(t * mult, 1)
        return w_mm, h_mm
    if len(nums) == 2:
        return round(nums[0] * mult, 1), round(nums[1] * mult, 1)
    return default_w, default_h


def _format_all_dimensions_to_mm(raw_str: str, default_w: float, default_h: float) -> str:
    """
    Formats all dimensions in an Odoo dimension string to mm (preserving 3D P x L x T
    such as '5.05 x 2 x 9.25 cm' -> '50.5 x 20 x 92.5').
    """
    def _clean_num(v: float) -> str:
        r = round(v, 1)
        return str(int(r)) if r == int(r) else str(r)

    if not raw_str:
        return f"{_clean_num(default_w)} x {_clean_num(default_h)}"
    s = str(raw_str).strip()
    nums = [
        float(x.replace(",", "."))
        for x in re.findall(r"\d+(?:[.,]\d+)?", s)
    ]
    if not nums:
        return f"{_clean_num(default_w)} x {_clean_num(default_h)}"
    mult = 10.0 if max(nums) <= 150.0 else 1.0
    return " x ".join(_clean_num(n * mult) for n in nums)


def _connect_odoo(
    url: Optional[str] = None,
    db: Optional[str] = None,
    username: Optional[str] = None,
    api_key: Optional[str] = None,
) -> Tuple[xmlrpc.client.ServerProxy, str, int, str]:
    """
    Authenticates against Odoo 14 XML-RPC using credentials loaded from `.env`
    and returns `(models_proxy, db_name, uid, secret)`.
    """
    base_url = (url or get_env("ODOO_URL")).rstrip("/")
    target_user = (username or get_env("ODOO_USER")).strip()
    env_db = get_env("ODOO_DB")
    fallback_dbs = [
        d.strip() for d in get_env("ODOO_FALLBACK_DBS").split(",") if d.strip()
    ]
    candidate_dbs = [db] if db else [d for d in [env_db, *fallback_dbs] if d]
    candidate_secrets = [
        s for s in [api_key, get_env("ODOO_API_KEY"), get_env("ODOO_PASSWORD")] if s
    ]

    if not base_url or not target_user or not candidate_dbs or not candidate_secrets:
        raise RuntimeError(
            "Konfigurasi Odoo belum lengkap di file `.env` "
            "(pastikan ODOO_URL, ODOO_DB, ODOO_USER, dan ODOO_API_KEY sudah diisi)."
        )

    common = xmlrpc.client.ServerProxy(f"{base_url}/xmlrpc/2/common", allow_none=True)
    models = xmlrpc.client.ServerProxy(f"{base_url}/xmlrpc/2/object", allow_none=True)

    last_err: Optional[Exception] = None
    for db_name in candidate_dbs:
        if not db_name:
            continue
        for secret in candidate_secrets:
            try:
                uid = common.authenticate(db_name, target_user, secret, {})
                if uid:
                    return models, db_name, int(uid), secret
            except Exception as exc:
                last_err = exc

    raise RuntimeError(
        f"Gagal terhubung atau autentikasi ke Odoo ({base_url}): {last_err or 'UID kosong'}"
    )


def search_manufacturing_orders(
    query: str = "",
    limit: int = 25,
    url: Optional[str] = None,
    db: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Searches `mrp.production` records in Odoo by MO number (`WH/MO/...`),
    SPK number (`no_spk`), job description (`description`), or customer (`pelanggan`).
    """
    models, active_db, uid, secret = _connect_odoo(url=url, db=db)
    q = (query or "").strip()

    domain: List[Any] = []
    if q:
        clean_digits = re.sub(r"[^\d]", "", q)
        if clean_digits and clean_digits == q.replace(".", "").replace(",", ""):
            spk_int = int(clean_digits)
            domain = [
                "|",
                "|",
                "|",
                ["no_spk", "=", spk_int],
                ["name", "ilike", q],
                ["description", "ilike", q],
                ["pelanggan.name", "ilike", q],
            ]
        else:
            domain = [
                "|",
                "|",
                ["name", "ilike", q],
                ["description", "ilike", q],
                ["pelanggan.name", "ilike", q],
            ]

    fields = [
        "id",
        "name",
        "no_spk",
        "description",
        "product_id",
        "pelanggan",
        "kategori",
        "product_qty",
        "product_uom_id",
        "deadline",
        "cetak_baru",
        "state",
        "create_date",
    ]
    rows = models.execute_kw(
        active_db,
        uid,
        secret,
        "mrp.production",
        "search_read",
        [domain],
        {"fields": fields, "limit": int(limit), "order": "id desc"},
    )

    items: List[Dict[str, Any]] = []
    for r in rows:
        mo_name = str(r.get("name") or "").strip()
        no_spk = int(r.get("no_spk") or 0)
        desc = str(r.get("description") or "").strip() or _clean_m2o_name(r.get("product_id"))
        cust = _clean_m2o_name(r.get("pelanggan")) or "-"
        kat = str(r.get("kategori") or "").strip() or "-"
        qty_val = int(round(float(r.get("product_qty") or 0)))
        uom_name = _clean_m2o_name(r.get("product_uom_id")) or "pcs"
        qty_fmt = f"{qty_val:,}".replace(",", ".") + f" {uom_name}"
        job_num = f"SPK-{no_spk} ({mo_name})" if no_spk > 0 else mo_name

        items.append(
            {
                "id": r["id"],
                "mo_name": mo_name,
                "no_spk": no_spk if no_spk > 0 else None,
                "job_number": job_num,
                "description": desc,
                "customer_name": cust,
                "kategori": kat,
                "quantity": qty_fmt,
                "deadline": str(r.get("deadline") or "-"),
                "cetak_baru": bool(r.get("cetak_baru", True)),
                "state": str(r.get("state") or "draft"),
            }
        )

    return {
        "database": active_db,
        "count": len(items),
        "items": items,
    }


def map_odoo_mo_to_spk_payload(
    mo: Dict[str, Any],
    bom: Optional[Dict[str, Any]] = None,
    operations: Optional[List[Dict[str, Any]]] = None,
    workorders: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """
    Converts structured Odoo `mrp.production` + `mrp.bom` + `mrp.routing.workcenter` + `mrp.workorder`
    records into PrepressQC Studio's unified Job + 3 Checklist Forms auto-fill payload.
    """
    bom = bom or {}
    operations = operations or []
    workorders = workorders or []

    mo_name = str(mo.get("name") or "").strip()
    no_spk_int = int(mo.get("no_spk") or 0)
    no_spk_fmt = f"{no_spk_int:,}" if no_spk_int > 0 else ""

    if no_spk_int > 0 and mo_name:
        job_number = f"SPK-{no_spk_int} ({mo_name})"
    elif no_spk_int > 0:
        job_number = f"SPK-{no_spk_int}"
    else:
        job_number = mo_name or "SPK-ODOO"

    product_raw = _clean_m2o_name(mo.get("product_id"))
    m_code = re.search(r"\[([^\]]+)\]", product_raw)
    item_code = (
        m_code.group(1).strip()
        if m_code
        else (f"SPK-{no_spk_int}" if no_spk_int > 0 else (mo_name or "ITEM-01"))
    )

    product_name = (
        str(mo.get("description") or "").strip()
        or str(bom.get("nama_spk") or "").strip()
        or re.sub(r"^\[[^\]]+\]\s*", "", product_raw).strip()
        or "Produk Cetakan Prepress"
    )

    customer_name = _clean_m2o_name(mo.get("pelanggan")) or "Customer Umum"
    kategori = str(mo.get("kategori") or bom.get("kategori") or "").strip()

    kat_low = f"{kategori} {product_name} {product_raw}".lower()
    if any(k in kat_low for k in ("etiket", "label", "sticker", "stiker", "hangtag", "bandrol")):
        package_type = "Label / Etiket / Sticker"
    elif any(k in kat_low for k in ("pouch", "sachet", "standing", "foil")):
        package_type = "Flexible Packaging / Standing Pouch"
    elif any(k in kat_low for k in ("corrugated", "flute", "karton box", "master box")):
        package_type = "Corrugated Box"
    elif any(k in kat_low for k in ("kalender", "buku", "majalah", "brosur", "flyer", "kartu", "amplop", "map", "paper bag", "paperbag")):
        package_type = "Commercial Print / Brosur"
    else:
        package_type = "Folding Carton / Box"

    qty_val = int(round(float(mo.get("product_qty") or 0)))
    uom_name = _clean_m2o_name(mo.get("product_uom_id")) or "pcs"
    quantity_str = f"{qty_val:,}".replace(",", ".") + f" {uom_name}"

    cetak_baru = bool(mo.get("cetak_baru", True))
    repeat_flag = bool(mo.get("repeat", False))
    repeat_perubahan = str(mo.get("repeat_perubahan") or "").strip()
    if repeat_flag and repeat_perubahan:
        cetak_status = f"Repeat dengan Perubahan ({repeat_perubahan})"
    elif repeat_flag or not cetak_baru:
        cetak_status = "Ulang (Repeat)"
    else:
        cetak_status = "Baru"

    uk_jadi_raw = str(bom.get("ukuran_kertas") or "").strip()
    uk_potong_raw = str(bom.get("ukuran_potong") or "").strip()
    target_w, target_h = _parse_cm_dimensions_to_mm(uk_jadi_raw, 120.0, 180.0)
    layout_w, layout_h = _parse_cm_dimensions_to_mm(uk_potong_raw, 530.0, 740.0)
    dimensi_produk_mm = _format_all_dimensions_to_mm(uk_jadi_raw, target_w, target_h)
    ukuran_kertas_mm = _format_all_dimensions_to_mm(uk_potong_raw, layout_w, layout_h)

    kertas_plano = (
        _clean_m2o_name(bom.get("jenis_kertas"))
        or str(bom.get("kertas_gr_plano") or "").strip()
        or "-"
    )
    lembar_plano = int(round(float(bom.get("lembar_plano") or 1)))
    lembar_jadi = int(round(float(bom.get("lembar_druck") or 1)))
    expected_nup = max(1, lembar_jadi)
    jumlah_lembar = int(round(float(bom.get("jumlah_druck") or bom.get("jumlah_plano") or 0)))
    insheet_val = int(round(float(bom.get("insheet") or 0)))

    # Inspect operations & workorders for machine, plates, colors, layout side, and finishing
    mesin_detected = "SM"
    plat_note = ""
    has_cmyk = True
    spot_colors: List[str] = []
    muka_count = 1
    side2_mode = ""

    fin_lam_glossy = False
    fin_lam_doff = False
    fin_waterbase = False
    fin_varnish = False
    fin_dripoff = False
    fin_spot_uv = False
    fin_uv_varnish = False
    fin_hotprint = False
    fin_hotprint_warna = ""
    fin_emboss = False
    fin_deboss = False
    fin_plong = False
    pisau_putus = False
    pisau_rit = False
    pisau_perforasi = False
    fin_lem_samping = False
    fin_lem_lockbottom = False
    fin_lem_manual = False
    fin_double_tape = False
    finishing_items: List[str] = []
    urutan_steps: List[str] = []

    # Map workorder notes by operation_id if available
    wo_notes_by_op: Dict[int, str] = {}
    for w in workorders:
        op_m2o = w.get("operation_id")
        op_id = op_m2o[0] if isinstance(op_m2o, (list, tuple)) and op_m2o else None
        w_note = str(w.get("operation_note") or "").strip()
        if op_id and w_note:
            wo_notes_by_op[int(op_id)] = w_note

    for idx, op in enumerate(operations, start=1):
        op_name = str(op.get("name") or "").strip()
        op_low = op_name.lower()
        wc_name = _clean_m2o_name(op.get("workcenter_id"))
        op_note = str(op.get("note") or wo_notes_by_op.get(int(op.get("id") or 0), "") or "").strip()

        step_desc = f"{idx}. {op_name}"
        if wc_name and wc_name.lower() != op_low:
            step_desc += f" ({wc_name})"
        if op_note:
            step_desc += f": {op_note}"
        urutan_steps.append(step_desc)

        if "plat" in op_low:
            if wc_name:
                mesin_detected = wc_name
            if op_note:
                plat_note = op_note
        elif "cetak" in op_low:
            if wc_name:
                mesin_detected = wc_name
            if op.get("depan") or op.get("belakang"):
                has_cmyk = True
            for extra_col_field in ("depan_tambah_warna", "belakang_tambah_warna"):
                extra_val = str(op.get(extra_col_field) or "").strip()
                if extra_val and extra_val != "-":
                    for tok in re.split(r"[,+/;&]+", extra_val):
                        t = tok.strip()
                        if t and t not in spot_colors:
                            spot_colors.append(t)
            if op.get("side1") == "muka2" or op.get("belakang"):
                muka_count = 2
            if op.get("side2"):
                side2_mode = str(op.get("side2")).strip().lower()

        # Finishing detection
        combined_fin = f"{op_name} {wc_name} {op_note} {op.get('fin_lain') or ''} {op.get('coating_ket') or ''}".lower()
        if "drip off" in combined_fin or "dripoff" in combined_fin:
            fin_dripoff = True
            finishing_items.append("Drip Off")
        if "waterbase" in combined_fin or "wb" in combined_fin.split():
            fin_waterbase = True
            finishing_items.append("Waterbase")
        if "spot uv" in combined_fin:
            fin_spot_uv = True
            finishing_items.append("Spot UV")
        elif "uv" in combined_fin:
            fin_uv_varnish = True
            finishing_items.append("UV Varnish")
        elif "varnish" in combined_fin or "vernish" in combined_fin:
            fin_varnish = True
            finishing_items.append("Varnish")

        if "gloss" in combined_fin:
            fin_lam_glossy = True
            finishing_items.append("Laminasi Glossy")
        if "doff" in combined_fin or "matte" in combined_fin:
            fin_lam_doff = True
            finishing_items.append("Laminasi Doff")

        if "hot print" in combined_fin or "hotprint" in combined_fin or "foil" in combined_fin:
            fin_hotprint = True
            hp_col = str(op.get("hot_print_warna") or op_note or "").strip()
            if hp_col:
                fin_hotprint_warna = hp_col
            finishing_items.append(f"Hot Print ({hp_col})" if hp_col else "Hot Print")

        if "emboss" in combined_fin or "deboss" in combined_fin:
            eb_mode = str(op.get("emboss_naik_turun") or "").lower()
            if eb_mode == "turun" or "deboss" in combined_fin:
                fin_deboss = True
                finishing_items.append("Deboss")
            else:
                fin_emboss = True
                finishing_items.append("Emboss")

        if "plong" in combined_fin or "pond" in combined_fin or "die" in combined_fin:
            fin_plong = True
            plong_mode = str(op.get("plong") or "").strip()
            if plong_mode == "putus":
                pisau_putus = True
            elif plong_mode == "rit":
                pisau_rit = True
            elif plong_mode == "putusRit":
                pisau_putus = True
                pisau_rit = True
            elif plong_mode in ("perforasi", "putusPerforasi"):
                pisau_putus = True
                pisau_perforasi = True
            else:
                pisau_putus = True
                pisau_rit = True
            finishing_items.append(f"Plong ({plong_mode})" if plong_mode else "Plong")

        pack_lem = str(op.get("pack_lem") or "").strip()
        if pack_lem or "lem" in op_low:
            if pack_lem == "samping":
                fin_lem_samping = True
                finishing_items.append("Lem Samping")
            elif pack_lem == "bottom":
                fin_lem_lockbottom = True
                finishing_items.append("Lock Bottom")
            elif pack_lem == "sampingbottom":
                fin_lem_samping = True
                finishing_items.append("Lem Samping")
                fin_lem_lockbottom = True
                finishing_items.append("Lock Bottom")
            elif pack_lem == "doubletap":
                fin_double_tape = True
                finishing_items.append("Double Tape")
            else:
                fin_lem_manual = True
                finishing_items.append("Lem Manual")

    # Fallback to workorders if operations list was empty
    if not operations and workorders:
        for idx, w in enumerate(workorders, start=1):
            w_name = str(w.get("name") or "").strip()
            wc_name = _clean_m2o_name(w.get("workcenter_id"))
            w_note = str(w.get("operation_note") or "").strip()
            urutan_steps.append(f"{idx}. {w_name} ({wc_name})" + (f": {w_note}" if w_note else ""))
            if "cetak" in w_name.lower() and wc_name:
                mesin_detected = wc_name
            elif "plat" in w_name.lower() and w_note:
                plat_note = w_note

    if "metalize" in product_name.lower() or "silver" in kertas_plano.lower():
        if not any(s.lower() in ("putih", "white") for s in spot_colors):
            spot_colors.insert(0, "Putih (White Ink)")

    if spot_colors:
        color_spec = f"CMYK + Spot ({', '.join(spot_colors)})"
        warna_cetak_form = "CMYK + Separasi"
        pantone_form = ", ".join(spot_colors)
    else:
        color_spec = "CMYK (4 Warna Process)"
        warna_cetak_form = "CMYK"
        pantone_form = "-"

    mesin_up = mesin_detected.upper()
    is_digital = any(k in mesin_up for k in ("KONICA", "DIGITAL", "INDIGO", "XEROX"))
    print_method = "Cetak Digital" if is_digital else "Cetak Offset"

    # Acuan & Proof/ACC/Langsung
    acuan_raw = str(mo.get("acuan") or "").strip()
    proof_sel = str(mo.get("proof_acc_langsung") or "").strip().lower()
    proof_label_map = {
        "proof": "Proof",
        "acc_datang": "ACC Datang",
        "acc_foto": "ACC Foto",
        "langsung": "Langsung",
    }
    proof_badge = proof_label_map.get(proof_sel, proof_sel.upper() if proof_sel else "")
    acuan_combined = " • ".join(x for x in [proof_badge, acuan_raw] if x) or "Sesuai SPK"

    acuan_low = acuan_combined.lower()
    acuan_cetakan = "cetakan" in acuan_low or "contoh" in acuan_low or "sample" in acuan_low
    acuan_dummy = "dummy" in acuan_low or "proof" in acuan_low
    acuan_pantone = "pantone" in acuan_low or "tc" in acuan_low
    acuan_acc_datang = "datang" in acuan_low or proof_sel == "acc_datang"
    acuan_acc_foto = "foto" in acuan_low or "wa" in acuan_low or proof_sel == "acc_foto"
    acuan_lainnya = "langsung" in acuan_low or not any(
        [acuan_cetakan, acuan_dummy, acuan_pantone, acuan_acc_datang, acuan_acc_foto]
    )

    ket_raw = str(mo.get("keterangan") or "").strip()
    urutan_str = " | ".join(urutan_steps)
    notes_parts = []
    if urutan_str:
        notes_parts.append(f"Urutan Kerja: {urutan_str}")
    if ket_raw:
        notes_parts.append(f"Keterangan SPK: {ket_raw}")
    if acuan_raw:
        notes_parts.append(f"Acuan: {acuan_raw}")
    notes_full = " | ".join(notes_parts)

    deadline_str = str(mo.get("deadline") or "-")
    marketing_str = _clean_m2o_name(mo.get("marketing")) or "-"
    ppic_str = _clean_m2o_name(mo.get("user_id")) or "-"

    common_checklist = {
        "customer": customer_name,
        "nama_file": product_name,
        "warna_cmyk": has_cmyk,
        "warna_pantone": len(spot_colors) > 0,
        "warna_cetak": warna_cetak_form,
        "kode_pantone_tc": pantone_form,
        "bleed_mm": "3",
        "dpi_value": "300",
        "catatan_notes": notes_full,
    }

    akhir_overrides = {
        **common_checklist,
        "ukuran_terbentang_mm": f"{_fmt_dim(target_w)} x {_fmt_dim(target_h)}",
        "ukuran_dimensi_jadi_mm": f"{_fmt_dim(target_w)} x {_fmt_dim(target_h)}",
        "uk_potong_kertas_mm": f"{_fmt_dim(layout_w)} x {_fmt_dim(layout_h)}",
        "ukuran_dimensi_jadi_mm": dimensi_produk_mm,
        "uk_potong_kertas_mm": ukuran_kertas_mm,
        "jumlah_up_druk": str(expected_nup),
        "muka_1": muka_count == 1,
        "muka_2": muka_count > 1,
        "layout_balik_kertas": side2_mode == "balik",
        "layout_lain_unleg": side2_mode == "anleg",
        "layout_lain_plat": side2_mode == "plat" or (muka_count == 1 and not side2_mode),
        "pisau_pisau": pisau_putus or fin_plong,
        "pisau_rit": pisau_rit or fin_plong,
        "pisau_perporasi": pisau_perforasi,
        "mesin_sm": "SM" in mesin_up and "SORM" not in mesin_up and "SORS" not in mesin_up,
        "mesin_cd": "CD" in mesin_up,
        "mesin_sorsz": "SORS" in mesin_up,
        "mesin_sormz": "SORM" in mesin_up,
        "mesin_gto": "GTO" in mesin_up,
        "mesin_konica": is_digital,
        "fin_lam_glossy": fin_lam_glossy,
        "fin_lam_doff": fin_lam_doff,
        "fin_waterbase": fin_waterbase,
        "fin_varnish": fin_varnish,
        "fin_dripoff": fin_dripoff,
        "fin_spot_uv": fin_spot_uv,
        "fin_uv_varnish": fin_uv_varnish,
        "fin_hotprint": fin_hotprint,
        "fin_hotprint_warna": fin_hotprint_warna,
        "fin_emboss": fin_emboss,
        "fin_deboss": fin_deboss,
        "fin_lem_samping": fin_lem_samping,
        "fin_lem_lockbottom": fin_lem_lockbottom,
        "fin_lem_manual": fin_lem_manual,
        "fin_double_tape": fin_double_tape,
        "acuan_contoh_cetakan": acuan_cetakan,
        "acuan_dummy_cek": acuan_dummy,
        "acuan_pantone_tc": acuan_pantone,
        "acuan_acc_datang": acuan_acc_datang,
        "acuan_acc_foto": acuan_acc_foto,
        "acuan_lainnya": acuan_lainnya,
        "acuan_lainnya_text": acuan_combined,
    }

    mesin_summary = mesin_detected
    if plat_note:
        mesin_summary += f" ({plat_note})"

    return {
        "source": "odoo",
        "mo_id": mo.get("id"),
        "job_number": job_number,
        "item_code": item_code,
        "product_name": product_name,
        "customer_name": customer_name,
        "package_type": package_type,
        "print_method": print_method,
        "target_width_mm": target_w,
        "target_height_mm": target_h,
        "layout_width_mm": layout_w,
        "layout_height_mm": layout_h,
        "required_bleed_mm": 3.0,
        "min_dpi": 300,
        "color_spec": color_spec,
        "expected_nup": expected_nup,
        "notes": notes_full,
        "spk_meta": {
            "production_order": mo_name or "-",
            "no_spk": no_spk_fmt or "-",
            "kategori": kategori or "-",
            "quantity": quantity_str,
            "cetak_status": cetak_status,
            "uk_jadi_raw": f"{uk_jadi_raw or '-'} -> {_fmt_dim(target_w)} x {_fmt_dim(target_h)} mm",
            "uk_potong_raw": f"{uk_potong_raw or '-'} -> {_fmt_dim(layout_w)} x {_fmt_dim(layout_h)} mm",
            "kertas_plano": kertas_plano,
            "lembar_plano": str(lembar_plano),
            "lembar_jadi": str(expected_nup),
            "jumlah_lembar": f"{jumlah_lembar:,}".replace(",", ".") if jumlah_lembar else "-",
            "insheet": f"{insheet_val:,}".replace(",", ".") if insheet_val else "-",
            "mesin": mesin_summary,
            "finishing": ", ".join(dict.fromkeys(finishing_items)) if finishing_items else "-",
            "deadline": deadline_str,
            "marketing": marketing_str,
            "ppic": ppic_str,
            "acuan": acuan_combined,
            "keterangan": notes_full or "-",
        },
        "checklist_overrides": {
            "AWAL": dict(common_checklist),
            "ONEUP": dict(common_checklist),
            "AKHIR": akhir_overrides,
        },
    }


def _fmt_dim(v: float) -> str:
    if abs(v - round(v)) < 0.05:
        return str(int(round(v)))
    return f"{v:.1f}"


def fetch_spk_from_odoo(
    mo_id: Optional[int] = None,
    query: Optional[str] = None,
    url: Optional[str] = None,
    db: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Fetches a single `mrp.production` record (by `mo_id` or search `query` like '15720' or 'WH/MO/05761'),
    along with its linked `mrp.bom`, `mrp.routing.workcenter` operations, and `mrp.workorder` records,
    and returns the mapped SPK payload for PrepressQC Studio.
    """
    models, active_db, uid, secret = _connect_odoo(url=url, db=db)

    mo_records: List[Dict[str, Any]] = []
    if mo_id:
        mo_records = models.execute_kw(
            active_db, uid, secret, "mrp.production", "read", [[int(mo_id)]]
        )
    elif query:
        q = query.strip()
        clean_digits = re.sub(r"[^\d]", "", q)
        if clean_digits and clean_digits == q.replace(".", "").replace(",", ""):
            domain: List[Any] = [
                "|",
                ["no_spk", "=", int(clean_digits)],
                ["name", "ilike", q],
            ]
        else:
            domain = [
                "|",
                "|",
                ["name", "ilike", q],
                ["description", "ilike", q],
                ["pelanggan.name", "ilike", q],
            ]
        mo_records = models.execute_kw(
            active_db,
            uid,
            secret,
            "mrp.production",
            "search_read",
            [domain],
            {"limit": 1, "order": "id desc"},
        )

    if not mo_records:
        raise ValueError(
            f"Manufacturing Order '{query or mo_id}' tidak ditemukan di database Odoo ({active_db})."
        )

    mo = mo_records[0]
    bom_data: Dict[str, Any] = {}
    operations_data: List[Dict[str, Any]] = []
    workorders_data: List[Dict[str, Any]] = []

    bom_m2o = mo.get("bom_id")
    if isinstance(bom_m2o, (list, tuple)) and bom_m2o:
        bom_id = int(bom_m2o[0])
        boms = models.execute_kw(active_db, uid, secret, "mrp.bom", "read", [[bom_id]])
        if boms:
            bom_data = boms[0]
            op_ids = bom_data.get("operation_ids") or []
            if op_ids:
                operations_data = models.execute_kw(
                    active_db,
                    uid,
                    secret,
                    "mrp.routing.workcenter",
                    "read",
                    [op_ids],
                )

    wo_ids = mo.get("workorder_ids") or []
    if wo_ids:
        try:
            workorders_data = models.execute_kw(
                active_db, uid, secret, "mrp.workorder", "read", [wo_ids]
            )
        except Exception:
            workorders_data = []

    payload = map_odoo_mo_to_spk_payload(mo, bom_data, operations_data, workorders_data)
    payload["odoo_db"] = active_db
    return payload
