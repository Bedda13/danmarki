import Database from '@tauri-apps/plugin-sql';

let db: Database | null = null;

export async function initDatabase() {
    try {
        if (!db) {
            db = await Database.load('sqlite:danmarki.db');
            
            await db.execute(`
                CREATE TABLE IF NOT EXISTS commandes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    client_nom TEXT NOT NULL,
                    client_telephone TEXT NOT NULL,
                    client_adresse TEXT,
                    client_table TEXT,
                    produits TEXT NOT NULL,
                    total REAL NOT NULL,
                    type_commande TEXT NOT NULL,
                    frais_livraison REAL DEFAULT 0,
                    statut TEXT DEFAULT 'confirmée',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    date_string TEXT
                )
            `);
            
            console.log("Base de données SQLite initialisée");
        }
        return db;
    } catch (error) {
        console.error("Erreur d'initialisation SQLite:", error);
        throw error;
    }
}

export async function saveOrder(orderData: any) {
    const database = await initDatabase();
    
    try {
        const result = await database.execute(
            `INSERT INTO commandes 
             (client_nom, client_telephone, client_adresse, client_table, 
              produits, total, type_commande, frais_livraison, statut, date_string) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
                orderData.client.nom,
                orderData.client.telephone,
                orderData.client.adresse || null,
                orderData.client.table || null,
                JSON.stringify(orderData.produits),
                orderData.total,
                orderData.type_commande,
                orderData.frais_livraison || 0,
                orderData.statut || 'confirmée',
                orderData.date_string || new Date().toISOString()
            ]
        );
        
        console.log("Commande sauvegardée, résultat:", result);
        return result.lastInsertId;
        
    } catch (error) {
        console.error("Erreur lors de la sauvegarde:", error);
        throw error;
    }
}

export async function getOrders() {
    const database = await initDatabase();
    const orders = await database.select('SELECT * FROM commandes ORDER BY created_at DESC');
    return orders;
}

export async function getOrderById(id: number) {
    const database = await initDatabase();
    const order = await database.select('SELECT * FROM commandes WHERE id = $1', [id]);
    return order[0];
}