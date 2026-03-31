import pool from '../db/index.js';

export async function getAllContainers({ status, search } = {}) {
  const conditions = [];
  const values = [];

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}::container_status`);
  }

  if (search) {
    values.push(`%${search.toLowerCase()}%`);
    const n = values.length;
    conditions.push(`(LOWER(container_number) LIKE $${n} OR LOWER(origin_port) LIKE $${n} OR LOWER(destination_port) LIKE $${n})`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `SELECT * FROM containers ${where} ORDER BY eta ASC NULLS LAST`,
    values
  );
  return rows;
}

export async function getContainerById(id) {
  const { rows } = await pool.query('SELECT * FROM containers WHERE id = $1', [id]);
  return rows[0] ?? null;
}

export async function createContainer(data) {
  const {
    container_number, carrier, origin_port, destination_port,
    etd, eta, atd, ata, status, cargo_description, notes,
  } = data;

  const { rows } = await pool.query(
    `INSERT INTO containers
       (container_number, carrier, origin_port, destination_port, etd, eta, atd, ata, status, cargo_description, notes)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::container_status,$10,$11)
     RETURNING *`,
    [container_number, carrier, origin_port, destination_port,
     etd || null, eta || null, atd || null, ata || null,
     status ?? 'Booked', cargo_description, notes]
  );
  return rows[0];
}

export async function updateContainer(id, data) {
  const fields = [
    'carrier', 'origin_port', 'destination_port',
    'etd', 'eta', 'atd', 'ata', 'status',
    'cargo_description', 'notes',
  ];

  const setClauses = [];
  const values = [];

  for (const field of fields) {
    if (data[field] !== undefined) {
      values.push(field === 'status' ? data[field] : (data[field] || null));
      const cast = field === 'status' ? '::container_status' : '';
      setClauses.push(`${field} = $${values.length}${cast}`);
    }
  }

  if (setClauses.length === 0) return getContainerById(id);

  values.push(id);
  const { rows } = await pool.query(
    `UPDATE containers SET ${setClauses.join(', ')} WHERE id = $${values.length} RETURNING *`,
    values
  );
  return rows[0] ?? null;
}

export async function deleteContainer(id) {
  const { rowCount } = await pool.query('DELETE FROM containers WHERE id = $1', [id]);
  return rowCount > 0;
}
