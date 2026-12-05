import path from 'path'
import fs from 'fs-extra'
import axios from 'axios'
import dayjs from 'dayjs'
import genererXML from './generer-xml.js'
import { renderPage } from 'vike/server'
import { fileURLToPath } from 'url'
import { etat } from './etat.js'
import {
	tailleLotTransaction,
	verifierIdentifiantPad,
	nettoyerPads,
	supprimerDoublons,
	supprimerSession,
	executerTransactions,
	comparerHash,
	decrireErreurRequete,
	lireRoleEduclasse
} from './fonctions.js'
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Pages rendues par Vike : accueil, page utilisateur, pad, flux RSS, maintenance, admin
export default function enregistrerRoutesPages ({
	app,
	hote,
	hoteTeleversement,
	langues,
	langueParDefaut,
	db,
	dureeSession,
	earlyHints103,
	fonctions
}) {
	const {
		recupererDonneesUtilisateur,
		recupererDonneesPad,
		recupererDonneesBlocs,
		recupererDonneesPadJSON,
		verifierAccesTicket
	} = fonctions

	app.get('/', async (req, res, next) => {
		if (etat.maintenance === true) return res.redirect(302, '/maintenance')
		if (req.session.identifiant && req.session.statut === 'utilisateur') return res.redirect(302, '/u/' + req.session.identifiant)
		let langue = langueParDefaut
		if (req.session.hasOwnProperty('langue') && req.session.langue !== '') {
			langue = req.session.langue
		}
		const pageContextInit = {
			urlOriginal: req.originalUrl,
			params: req.query,
			hote: hote,
			langues: langues,
			langue: langue
		}
		const pageContext = await renderPage(pageContextInit)
		if (pageContext.errorWhileRendering) {
			if (!pageContext.httpResponse) throw pageContext.errorWhileRendering
		}
		const { httpResponse } = pageContext
		if (!httpResponse) return next()
		const { body, statusCode, headers, earlyHints } = httpResponse
		if (earlyHints103 === true && res.writeEarlyHints) {
			res.writeEarlyHints({ link: earlyHints.map(e => e.earlyHintLink) })
		}
		if (headers) {
			headers.forEach(([name, value]) => res.setHeader(name, value))
		}
		res.status(statusCode).send(body)
	})

	app.get('/u/:utilisateur', async (req, res, next) => {
		if (etat.maintenance === true) return res.redirect(302, '/maintenance')
		try {
			const identifiant = req.params.utilisateur
			const sessionValide = (
				identifiant === req.session.identifiant &&
				req.session.statut === 'utilisateur' &&
				req.session.hasOwnProperty('motdepasse') &&
				req.session.motdepasse !== ''
			)
			if (!sessionValide) {
				supprimerSession(req)
				return res.redirect(302, '/')
			}
			let donneesUtilisateur = await db.HGETALL('utilisateurs:' + identifiant)
			donneesUtilisateur = donneesUtilisateur ? { ...donneesUtilisateur } : {}
			if (!donneesUtilisateur.motdepasse) {
				supprimerSession(req)
				return res.redirect(302, '/')
			}
			const motdepasseCorrect = comparerHash(req.session.motdepasse, donneesUtilisateur.motdepasse)
			if (!motdepasseCorrect) {
				supprimerSession(req)
				return res.redirect(302, '/')
			}
			const [padsCreesBrut, padsCorbeilleBrut, padsRejointsBrut, padsAdminsBrut, padsFavorisBrut] = await recupererDonneesUtilisateur(identifiant, req.session)
			let padsCrees = nettoyerPads(padsCreesBrut, identifiant)
			let padsCorbeille = nettoyerPads(padsCorbeilleBrut, identifiant)
			let padsRejoints = nettoyerPads(padsRejointsBrut, identifiant)
			let padsAdmins = nettoyerPads(padsAdminsBrut, identifiant)
			let padsFavoris = nettoyerPads(padsFavorisBrut, identifiant)
			const idsCorbeille = new Set(padsCorbeille.map(p => p.id))
			const idsAdmins = new Set(padsAdmins.map(p => p.id))
			// Filtrer les favoris supprimés
			const favorisSupprimes = padsFavoris.filter(p => idsCorbeille.has(p.id)).map(p => p.id)
			padsFavoris = padsFavoris.filter(p => !idsCorbeille.has(p.id))
			// Retirer les admins des pads rejoints
			padsRejoints = padsRejoints.filter(p => !idsAdmins.has(p.id))
			// Supprimer les doublons
			padsCrees = supprimerDoublons(padsCrees)
			padsCorbeille = supprimerDoublons(padsCorbeille)
			padsRejoints = supprimerDoublons(padsRejoints)
			padsAdmins = supprimerDoublons(padsAdmins)
			padsFavoris = supprimerDoublons(padsFavoris)
			// Gestion des dossiers
			let dossiers = []
			if (donneesUtilisateur.dossiers) {
				try {
					dossiers = JSON.parse(donneesUtilisateur.dossiers)
					dossiers.forEach(d => { d.pads = (d.pads || []).map(id => parseInt(id, 10)) })
				} catch {
					dossiers = []
				}
			}
			// Collecter les pads présents dans les dossiers
			const listePadsDossiers = new Set()
			const mapContenusSupprimesDossiers = new Map()
			dossiers.forEach(dossier => {
				dossier.pads.forEach(padId => {
					if (!listePadsDossiers.has(padId)) {
						listePadsDossiers.add(padId)
					}
					if (idsCorbeille.has(padId)) {
						mapContenusSupprimesDossiers.set(padId, dossier.id)
					}
				})
			})
			// Vérification par lots de l'existence des pads dans les dossiers
			const padsSupprimesDossiers = (await executerTransactions(Array.from(listePadsDossiers), async (padId) => {
				const padExiste = await db.EXISTS('pads:' + padId)
				if (!padExiste || padExiste === 0) {
					// Vérifier aussi le fichier JSON
					if (verifierIdentifiantPad(padId) && await fs.pathExists(path.join(__dirname, '..', '/static/pads/pad-' + padId + '.json'))) {
						return null
					}
					return padId
				}
				return null
			}, tailleLotTransaction)).filter(id => id !== null)
			// Nettoyage des dossiers : retirer les pads supprimés et doublons
			dossiers.forEach(dossier => {
				dossier.pads = dossier.pads.filter(id => !padsSupprimesDossiers.includes(id))
				dossier.pads = [...new Set(dossier.pads)]
			})
			await db.HSET('utilisateurs:' + identifiant, 'dossiers', JSON.stringify(dossiers))
			// Préparer contenus corbeille avec favoris et dossiers
			padsCorbeille.forEach(pad => {
				pad.favori = favorisSupprimes.includes(pad.id)
				pad.dossier = mapContenusSupprimesDossiers.has(pad.id) ? mapContenusSupprimesDossiers.get(pad.id) : ''
			})
			// Supprimer les pads corbeille des dossiers pour l'affichage
			dossiers.forEach(dossier => {
				dossier.pads = dossier.pads.filter(id => !idsCorbeille.has(id))
			})
			const pageContextInit = {
				urlOriginal: req.originalUrl,
				params: req.query,
				hote: hote,
				langues: langues,
				identifiant: req.session.identifiant,
				nom: req.session.nom,
				email: req.session.email,
				langue: req.session.langue,
				statut: req.session.statut,
				affichage: donneesUtilisateur.affichage,
				classement: donneesUtilisateur.classement,
				padsCrees,
				padsCorbeille,
				padsRejoints,
				padsAdmins,
				padsFavoris,
				dossiers
			}
			const pageContext = await renderPage(pageContextInit)
			if (pageContext.errorWhileRendering) {
				if (!pageContext.httpResponse) throw pageContext.errorWhileRendering
			}
			const { httpResponse } = pageContext
			if (!httpResponse) return next()
			const { body, statusCode, headers, earlyHints } = httpResponse
			if (earlyHints103 === true && res.writeEarlyHints) {
				res.writeEarlyHints({ link: earlyHints.map(e => e.earlyHintLink) })
			}
			if (headers) {
				headers.forEach(([name, value]) => res.setHeader(name, value))
			}
			res.status(statusCode).send(body)
		} catch (err) {
			console.error(err.stack)
			supprimerSession(req)
			res.redirect(302, '/')
		}
	})

	// Session d'invité vierge, comme Digipad la crée à la première visite (+ aucun rôle ÉduPad)
	function ouvrirSessionInvite (req)
	{
		const identifiant = 'u' + Math.random().toString(16).slice(3)

		req.session.identifiant = identifiant
		req.session.motdepasse = ''
		req.session.nom = identifiant.slice(0, 8).toUpperCase()
		req.session.email = ''
		req.session.langue = langueParDefaut
		req.session.statut = 'invite'
		req.session.acces = []
		req.session.pads = []
		req.session.rolesEduclasse = {}
		req.session.cookie.expires = new Date(Date.now() + dureeSession)
	}

	app.get('/p/:id/:token', async (req, res, next) => {
		if (etat.maintenance === true) return res.redirect(302, '/maintenance')
		try {
			if (req.session.identifiant === '' || req.session.identifiant === undefined) {
				ouvrirSessionInvite(req)
			}
			if (!req.session.hasOwnProperty('acces')) {
				req.session.acces = []
			}
			if (!req.session.hasOwnProperty('pads')) {
				req.session.pads = []
			}
			if (req.query.dgt && req.query.dgt !== '') {
				const codeJournal = String(req.params.id).replace(/[^\w-]/g, '').substring(0, 40)
				try {
					const base = process.env.DIGIDRIVE_BASE
					const secretEduclasse = process.env.EDUCLASSE_API_SECRET

					if (!base || !secretEduclasse)
					{
						throw new Error('DIGIDRIVE_BASE ou EDUCLASSE_API_SECRET absente')
					}

					const pad = req.params.id
					const corps = { ticket: req.query.dgt, outil: 'digipad', contenu: pad }
					const options = { timeout: 5000, headers: { Authorization: 'Bearer ' + secretEduclasse } }

					const { data } = await axios.post(base + 'inc/echanger_ticket.php', corps, options)

					// Rôles ÉduPad acceptés : le rôle est calculé par Educlasse et lu dans la ligne du ticket
					const rolesAcceptes = ['proprietaire', 'participant', 'lecteur']
					const identifiantValide = typeof data?.identifiant === 'string' && /^edu-(ens|elv)-[0-9]{1,10}$/.test(data.identifiant)
					const roleValide = typeof data?.role === 'string' && rolesAcceptes.includes(data.role)
										// Visiteur sans compte (code.php) : identifiant vide, toujours lecteur
					const visiteur = data?.identifiant === '' && data?.role === 'lecteur'
					const ticketAccepte = data?.statut === 'ticket_valide' && data.contenu === pad && roleValide && (identifiantValide || visiteur)

					if (!ticketAccepte)
					{
						let apercu = { statut: data?.statut ?? null, role: data?.role ?? null }

						if (typeof data === 'string')
						{
							apercu = data.slice(0, 300)
						}

						console.warn('[ÉduPad] Ticket refusé pour le pad ' + codeJournal + ' : ' + JSON.stringify(apercu))
					}
					else if (visiteur)
					{
						// Navigateur qui portait une session edu-… (ordinateur partagé) : le visiteur repart sans aucun droit
						if (req.session.statut !== 'invite')
						{
							ouvrirSessionInvite(req)
						}

						if (!req.session.rolesEduclasse || typeof req.session.rolesEduclasse !== 'object')
						{
							req.session.rolesEduclasse = {}
						}

						const padNumero = parseInt(pad, 10)
						const cleRole = String(padNumero)

						// 'lecteur' en dur : on ne fait pas confiance à data.role pour un visiteur
						req.session.rolesEduclasse[cleRole] = 'lecteur'
						req.session.pads = req.session.pads.filter((p) => p !== padNumero)
						req.session.cookie.expires = new Date(Date.now() + dureeSession)

						console.log('[ÉduPad] Visiteur lecteur sur le pad ' + codeJournal)
					}
					else
					{
						// Compte fantôme sans mot de passe : créé au premier passage, nom tenu à jour ensuite
						const cleUtilisateur = 'utilisateurs:' + data.identifiant
						let nom = String(data.nom ?? '').trim().slice(0, 100)

						if (nom === '')
						{
							nom = 'Enseignant·e'

							if (data.identifiant.startsWith('edu-elv-'))
							{
								nom = 'Élève'
							}
						}

						const existe = await db.EXISTS(cleUtilisateur)

						if (existe === 0)
						{
							const date = dayjs().format()
							await db.HSET(cleUtilisateur, ['id', data.identifiant, 'date', date, 'nom', nom, 'langue', langueParDefaut])
						}
						else
						{
							await db.HSET(cleUtilisateur, 'nom', nom)
						}

						const { acces, utilisateur } = await verifierAccesTicket(pad, data.identifiant, data.role)

						if (acces !== 'pad_debloque')
						{
							console.warn('[ÉduPad] Ticket valide mais accès refusé au pad ' + codeJournal + ' : ' + acces)
						}
						else
						{
							// Autre personne dans le même navigateur (ordinateur partagé) : on repart sans aucun droit
							if (req.session.identifiant !== utilisateur.id)
							{
								req.session.pads = []
								req.session.acces = []
								req.session.rolesEduclasse = {}
							}

							if (!req.session.rolesEduclasse || typeof req.session.rolesEduclasse !== 'object')
							{
								req.session.rolesEduclasse = {}
							}

							req.session.identifiant = utilisateur.id
							req.session.motdepasse = ''
							req.session.nom = utilisateur.nom
							req.session.statut = 'auteur'
							req.session.langue = utilisateur.langue

							const padNumero = parseInt(pad, 10)
							const cleRole = String(padNumero)

							if (data.role === 'proprietaire')
							{
								// Le propriétaire est administrateur : pas de rôle ÉduPad en plus
								delete req.session.rolesEduclasse[cleRole]

								if (!req.session.pads.includes(padNumero))
								{
									req.session.pads.push(padNumero)
								}
							}
							else
							{
								// Participant / lecteur : jamais dans session.pads (sinon administrateur)
								req.session.rolesEduclasse[cleRole] = data.role
								req.session.pads = req.session.pads.filter((p) => p !== padNumero)
							}

							req.session.cookie.expires = new Date(Date.now() + dureeSession)
						}
					}
				} catch (err) {
					console.error('[Digidrive] Échange du ticket impossible pour l\'accès au pad ' + codeJournal + ' : ' + decrireErreurRequete(err))
				}
			}
			const userAgent = req.headers['user-agent']
			const id = req.params.id
			const token = req.params.token
			let donneesPad
			try {
				if (!verifierIdentifiantPad(id)) return next()
				const padExiste = await db.EXISTS('pads:' + id)
				if (padExiste === 0 && await fs.pathExists(path.join(__dirname, '..', '/static/pads/' + id + '.json'))) {
					await recupererDonneesPadJSON(id)
				} else if (padExiste === 0) {
					donneesPad = 'pad_inexistant'
				}
				if (donneesPad !== 'pad_inexistant') {
					const roleEduclasse = lireRoleEduclasse(id, req.session)
					donneesPad = await recupererDonneesPad(id, token, req.session.identifiant, req.session.statut, req.session.pads, null, roleEduclasse)
				}
			} catch (err) {
				donneesPad = 'erreur'
				console.error(err.stack)
			}

			const rolePad = lireRoleEduclasse(id, req.session)

			const pageContextInit = {
				urlOriginal: req.originalUrl,
				params: req.query,
				hote: hote,
				hoteTeleversement: hoteTeleversement,
				userAgent: userAgent,
				langues: langues,
				identifiant: req.session.identifiant,
				nom: req.session.nom,
				email: req.session.email,
				langue: req.session.langue,
				statut: req.session.statut,
				pads: req.session.pads,
				roleEduclasse: rolePad,
				donneesPad: donneesPad
			}
			const pageContext = await renderPage(pageContextInit)
			if (pageContext.errorWhileRendering) {
				if (!pageContext.httpResponse) throw pageContext.errorWhileRendering
			}
			const { httpResponse } = pageContext
			if (!httpResponse) return next()
			const { body, statusCode, headers, earlyHints } = httpResponse
			if (earlyHints103 === true && res.writeEarlyHints) {
				res.writeEarlyHints({ link: earlyHints.map(e => e.earlyHintLink) })
			}
			if (headers) {
				headers.forEach(([name, value]) => res.setHeader(name, value))
			}
			res.status(statusCode).send(body)
		} catch (err) {
			console.error(err.stack)
			supprimerSession(req)
			res.redirect(302, '/')
		}
	})

	app.get('/p/:id/:token/rss', async (req, res) => {
		if (etat.maintenance === true) return res.redirect(302, '/maintenance')
		try {
			const id = req.params.id
			const token = req.params.token
			const identifiant = req.session.identifiant
			const statut = req.session.statut
			const pads = req.session.pads
			if (!verifierIdentifiantPad(id)) return res.redirect(302, '/')
			const padExiste = await db.EXISTS('pads:' + id)
			if (padExiste !== 1) return res.redirect(302, '/')
			let donneesPad = await db.HGETALL('pads:' + id)
			donneesPad = donneesPad ? { ...donneesPad } : {}
			const roleEduclasse = lireRoleEduclasse(id, req.session)
			const donneesBlocs = await recupererDonneesBlocs(id, token, identifiant, statut, pads, roleEduclasse)
			if (typeof donneesBlocs !== 'object' || !donneesBlocs) return res.redirect(302, '/')
			if (!donneesBlocs.accesLecture) return res.redirect(302, '/p/' + id + '/' + token)
			const titre = donneesPad.titre
			const lien = hote + '/p/' + id + '/' + token
			const langue = req.session.langue || langueParDefaut
			const xml = genererXML(hote, titre, lien, donneesBlocs.blocs, donneesBlocs.admin, langue)
			if (xml === null || xml === '') {
				res.redirect(302, '/p/' + id + '/' + token)
			} else {
				res.type('application/rss+xml; charset=utf-8')
				res.status(200).send(xml)
			}
		} catch (err) {
			console.error(err.stack)
			res.redirect(302, '/p/' + req.params.id + '/' + req.params.token)
		}
	})

	app.get('/maintenance', async (req, res, next) => {
		if (etat.maintenance === false) return res.redirect(302, '/')
		let langue = langueParDefaut
		if (req.session.hasOwnProperty('langue') && req.session.langue !== '') {
			langue = req.session.langue
		}
		const pageContextInit = {
			urlOriginal: req.originalUrl,
			params: req.query,
			hote: hote,
			langues: langues,
			langue: langue
		}
		const pageContext = await renderPage(pageContextInit)
		if (pageContext.errorWhileRendering) {
			if (!pageContext.httpResponse) throw pageContext.errorWhileRendering
		}
		const { httpResponse } = pageContext
		if (!httpResponse) return next()
		const { body, statusCode, headers, earlyHints } = httpResponse
		if (earlyHints103 === true && res.writeEarlyHints) {
			res.writeEarlyHints({ link: earlyHints.map(e => e.earlyHintLink) })
		}
		if (headers) {
			headers.forEach(([name, value]) => res.setHeader(name, value))
		}
		res.status(statusCode).send(body)
	})

	app.get('/admin', async (req, res, next) => {
		let langue = langueParDefaut
		if (req.session.hasOwnProperty('langue') && req.session.langue !== '') {
			langue = req.session.langue
		}
		const pageContextInit = {
			urlOriginal: req.originalUrl,
			params: req.query,
			hote: hote,
			langues: langues,
			langue: langue
		}
		const pageContext = await renderPage(pageContextInit)
		if (pageContext.errorWhileRendering) {
			if (!pageContext.httpResponse) throw pageContext.errorWhileRendering
		}
		const { httpResponse } = pageContext
		if (!httpResponse) return next()
		const { body, statusCode, headers, earlyHints } = httpResponse
		if (earlyHints103 === true && res.writeEarlyHints) {
			res.writeEarlyHints({ link: earlyHints.map(e => e.earlyHintLink) })
		}
		if (headers) {
			headers.forEach(([name, value]) => res.setHeader(name, value))
		}
		res.status(statusCode).send(body)
	})
}
