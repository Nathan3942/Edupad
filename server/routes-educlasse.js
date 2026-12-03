import { createHash, randomBytes, timingSafeEqual } from 'crypto'
import dayjs from 'dayjs'
import { verifierTitre, verifierIdentifiantPad } from './fonctions.js'

// API serveur-à-serveur appelée par Educlasse (ÉduPad) :
// création, renommage et suppression des pads
export default function enregistrerRoutesEduclasse ({ app, db, fonctions, educlasse_api_secret })
{
	const { creerPad, supprimerPad } = fonctions

	// Empreinte du secret calculée une seule fois au démarrage
	let empreinteSecret = null
	if (educlasse_api_secret)
	{
		empreinteSecret = createHash('sha256').update(educlasse_api_secret).digest()
	}


	//==================================================================================
	// OUTILS
	//==================================================================================

	// Middleware : vérifie l'en-tête « Authorization: Bearer <secret> »
	function verifierSecret (req, res, next) {
		const entete = req.headers.authorization || ''

		let recu = ''
		if (entete.startsWith('Bearer '))
		{
			recu = entete.slice(7)
		}

		if (!empreinteSecret || recu === '')
		{
			return res.status(401).json({ statut: 'non_autorise' })
		}

		// Deux empreintes SHA-256 = toujours 32 octets : timingSafeEqual ne peut pas échouer sur la longueur
		const empreinteRecue = createHash('sha256').update(recu).digest()

		if (!timingSafeEqual(empreinteRecue, empreinteSecret))
		{
			return res.status(401).json({ statut: 'non_autorise' })
		}

		next()
	}

	// Identifiant d'un enseignant Educlasse : nombre entier positif
	function verifierIdEduclasse (id)
	{
		if (typeof id !== 'string' && typeof id !== 'number')
		{
			return false
		}

		return /^[0-9]{1,10}$/.test(String(id))
	}

	// Lit un pad dans Redis, renvoie null s'il n'existe pas
	async function lirePad (digipadId)
	{
		const donneesPad = await db.HGETALL('pads:' + digipadId)

		if (!donneesPad || Object.keys(donneesPad).length === 0)
		{
			return null
		}

		return { ...donneesPad }
	}


	//==================================================================================
	// CRÉATION D'UN PAD
	//==================================================================================

	app.post('/api/educlasse/creer-pad', verifierSecret, async (req, res) =>
	{
		const { id_educlasse, titre } = req.body ?? {}

		if (!verifierIdEduclasse(id_educlasse) || !verifierTitre(titre))
		{
			return res.status(400).json({ statut: 'donnees_invalides' })
		}

		try
		{
			const identifiant = 'edu-ens-' + id_educlasse
			const id = await db.INCR('pad')
			const token = randomBytes(8).toString('hex')
			const date = dayjs().format()

			await creerPad(id, token, titre, date, identifiant, '', null)

			// creerPad() crée toujours le pad en « public » : on le passe en privé
			await db.HSET('pads:' + id, 'acces', 'prive')

			res.status(200).json({ statut: 'pad_cree', id, token })
		}
		catch (err)
		{
			console.error(err.stack)
			res.status(500).json({ statut: 'erreur_creation' })
		}
	})


	//==================================================================================
	// MODIFICATION DU TITRE
	//==================================================================================

	app.post('/api/educlasse/modifier-pad', verifierSecret, async (req, res) =>
	{
		const { digipad_id, id_educlasse, titre } = req.body ?? {}

		if (!verifierIdentifiantPad(digipad_id) || !verifierIdEduclasse(id_educlasse) || !verifierTitre(titre))
		{
			return res.status(400).json({ statut: 'donnees_invalides' })
		}

		try
		{
			const donneesPad = await lirePad(digipad_id)

			if (!donneesPad)
			{
				return res.status(404).json({ statut: 'pad_introuvable' })
			}

			if (donneesPad.identifiant !== 'edu-ens-' + id_educlasse)
			{
				return res.status(403).json({ statut: 'non_autorise' })
			}

			await db.HSET('pads:' + digipad_id, 'titre', titre)

			res.status(200).json({ statut: 'pad_modifie' })
		}
		catch (err)
		{
			console.error(err.stack)
			res.status(500).json({ statut: 'erreur_modification' })
		}
	})


	//==================================================================================
	// SUPPRESSION D'UN PAD
	//==================================================================================

	app.post('/api/educlasse/supprimer-pad', verifierSecret, async (req, res) =>
	{
		const { digipad_id, id_educlasse } = req.body ?? {}

		if (!verifierIdentifiantPad(digipad_id) || !verifierIdEduclasse(id_educlasse))
		{
			return res.status(400).json({ statut: 'donnees_invalides' })
		}

		try
		{
			const donneesPad = await lirePad(digipad_id)

			// Déjà absent : succès, pour qu'Educlasse puisse relancer une suppression sans erreur
			if (!donneesPad)
			{
				return res.status(200).json({ statut: 'deja_supprime' })
			}

			const identifiant = 'edu-ens-' + id_educlasse

			if (donneesPad.identifiant !== identifiant)
			{
				return res.status(403).json({ statut: 'non_autorise' })
			}

			// true = supprimer aussi les fichiers du pad
			const resultat = await supprimerPad(digipad_id, identifiant, true)

			if (!resultat)
			{
				return res.status(500).json({ statut: 'erreur_suppression' })
			}

			res.status(200).json({ statut: 'pad_supprime' })
		}
		catch (err)
		{
			console.error(err.stack)
			res.status(500).json({ statut: 'erreur_suppression' })
		}
	})
}