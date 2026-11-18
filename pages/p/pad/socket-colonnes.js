export default {
	ecouterSocketColonnes () {
		this.$socket.on('colonnesverrouillees', () => {
			this.chargement = false
			this.message = this.$t('verrouColonnes')
		})
		this.$socket.on('titrecolonneexistant', () => {
			this.chargement = false
			this.message = this.$t('erreurTitreColonneExistant')
		})
		this.$socket.on('limitecolonnes', (limite) => {
			this.chargement = false
			this.message = this.$t('limiteColonnes', { limite: limite })
		})
		this.$socket.on('ajoutercolonne', (donnees) => {
			this.menuColonne = null
			this.colonnes.splice(donnees.indexColonne, 0, [])
			this.affichageColonnes.splice(donnees.indexColonne, 0, true)
			const blocs = []
			this.colonnes.forEach((colonne, index) => {
				colonne.forEach((bloc) => {
					bloc.colonne = index
				})
				blocs.push(...colonne)
			})
			this.pad.colonnes = donnees.colonnes
			this.pad.affichageColonnes = donnees.affichageColonnes
			this.blocs = blocs
			if (donnees.hasOwnProperty('activiteId')) {
				this.activite.unshift({ id: donnees.activiteId, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'colonne-ajoutee' })
			}
			if (this.admin && this.identifiant === donnees.identifiant) {
				this.notification = this.$t('colonneAjoutee')
				this.$nextTick(() => {
					const menu = document.querySelectorAll('.menu-deroulant-colonne')[donnees.indexColonne]
					if (menu) menu.querySelector('.bouton-menu')?.focus()
				})
			} else if ((this.modale === 'bloc' || (this.modale === 'colonne' && this.modeColonne === 'edition')) && parseInt(this.colonne, 10) >= parseInt(donnees.indexColonne, 10)) {
				this.colonne = parseInt(this.colonne, 10) + 1
			}
			this.chargement = false
		})
		this.$socket.on('dupliquercolonne', (donnees) => {
			this.menuColonne = null
			const blocsColonne = this.pad.ordre === 'decroissant' ? donnees.blocs.slice().reverse() : donnees.blocs
			this.colonnes.splice(donnees.indexColonne, 0, blocsColonne)
			this.affichageColonnes.splice(donnees.indexColonne, 0, donnees.affichageColonnes[donnees.indexColonne])
			const blocs = []
			this.colonnes.forEach((colonne, index) => {
				colonne.forEach((bloc) => {
					bloc.colonne = index
				})
				blocs.push(...colonne)
			})
			this.pad.colonnes = donnees.colonnes
			this.pad.affichageColonnes = donnees.affichageColonnes
			this.blocs = blocs
			if (donnees.hasOwnProperty('activiteId')) {
				this.activite.unshift({ id: donnees.activiteId, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'colonne-dupliquee' })
			}
			if (this.admin && this.identifiant === donnees.identifiant) {
				this.notification = this.$t('colonneDupliquee')
				this.$nextTick(() => {
					const menu = document.querySelectorAll('.menu-deroulant-colonne')[donnees.indexColonne]
					if (menu) menu.querySelector('.bouton-menu')?.focus()
				})
			} else if ((this.modale === 'bloc' || (this.modale === 'colonne' && this.modeColonne === 'edition')) && parseInt(this.colonne, 10) >= parseInt(donnees.indexColonne, 10)) {
				this.colonne = parseInt(this.colonne, 10) + 1
			}
			this.chargement = false
		})
		this.$socket.on('modifiertitrecolonne', (colonnes, identifiant) => {
			this.pad.colonnes = colonnes
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('nomColonneModifie')
			}
			this.chargement = false
		})
		this.$socket.on('modifieraffichagecolonne', (affichageColonnes, valeur, colonne, identifiant, colonnes) => {
			this.pad.affichageColonnes = affichageColonnes
			if (Array.isArray(colonnes)) {
				this.pad.colonnes = colonnes
			}
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('affichageColonneModifie')
				this.chargement = false
			} else if (valeur) {
				this.$socket.emit('verifierblocscolonnes', this.pad.id, this.identifiant)
			} else if (valeur === false) {
				const blocs = JSON.parse(JSON.stringify(this.blocs))
				this.blocs = blocs.filter(bloc => parseInt(bloc.colonne, 10) !== parseInt(colonne, 10))
				this.chargement = false
			}
		})
		this.$socket.on('verifierblocscolonnes', (blocs) => {
			this.blocs = blocs
			this.definirColonnes(this.blocs)
			this.chargement = false
		})
		this.$socket.on('vidercolonne', (donnees) => {
			const blocs = JSON.parse(JSON.stringify(this.blocs))
			this.blocs = blocs.filter(bloc => parseInt(bloc.colonne, 10) !== parseInt(donnees.colonne, 10))
			this.definirColonnes(this.blocs)
			if (donnees.hasOwnProperty('activiteId')) {
				this.activite.unshift({ id: donnees.activiteId, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'colonne-videe' })
			}
			if (this.admin && this.identifiant === donnees.identifiant) {
				this.notification = this.$t('colonneVidee')
			}
			this.chargement = false
		})
		this.$socket.on('supprimercolonne', (donnees) => {
			this.menuColonne = null
			this.colonnes.splice(parseInt(donnees.colonne, 10), 1)
			this.affichageColonnes.splice(parseInt(donnees.colonne, 10), 1)
			const blocs = []
			this.colonnes.forEach((colonne, index) => {
				colonne.forEach((bloc) => {
					bloc.colonne = index
				})
				blocs.push(...colonne)
			})
			this.pad.colonnes = donnees.colonnes
			this.pad.affichageColonnes = donnees.affichageColonnes
			this.blocs = blocs
			if (donnees.hasOwnProperty('activiteId')) {
				this.activite.unshift({ id: donnees.activiteId, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'colonne-supprimee' })
			}
			if (this.admin && this.identifiant === donnees.identifiant) {
				this.notification = this.$t('colonneSupprimee')
			} else if (this.modale === 'bloc' && parseInt(this.colonne, 10) === parseInt(donnees.colonne, 10)) {
				this.fermerModaleBloc()
				this.notification = this.$t('colonneActuelleSupprimee')
			} else if (this.modale === 'bloc' && parseInt(this.colonne, 10) > parseInt(donnees.colonne, 10)) {
				this.colonne = parseInt(this.colonne, 10) - 1
			}
			this.chargement = false
		})
		this.$socket.on('deplacercolonne', (donnees) => {
			this.menuColonne = null
			const blocs = []
			const colonne = parseInt(donnees.colonne, 10)
			const donneesColonnes = this.colonnes[colonne]
			const donneesAffichageColonnes = this.affichageColonnes[colonne]
			if (donnees.direction === 'gauche') {
				this.colonnes.splice(colonne - 1, 0, donneesColonnes)
				this.colonnes.splice(colonne + 1, 1)
				this.affichageColonnes.splice(colonne - 1, 0, donneesAffichageColonnes)
				this.affichageColonnes.splice(colonne + 1, 1)
			} else if (donnees.direction === 'droite') {
				const donneesColonneDeplacee = this.colonnes[colonne + 1]
				this.colonnes.splice(colonne + 1, 0, donneesColonnes)
				this.colonnes.splice(colonne, 1, donneesColonneDeplacee)
				this.colonnes.splice(colonne + 2, 1)
				const donneesAffichageColonneDeplacee = this.affichageColonnes[colonne + 1]
				this.affichageColonnes.splice(colonne + 1, 0, donneesAffichageColonnes)
				this.affichageColonnes.splice(colonne, 1, donneesAffichageColonneDeplacee)
				this.affichageColonnes.splice(colonne + 2, 1)
			}
			this.colonnes.forEach((colonne, index) => {
				colonne.forEach((bloc) => {
					bloc.colonne = index
				})
				blocs.push(...colonne)
			})
			this.pad.colonnes = donnees.colonnes
			this.pad.affichageColonnes = donnees.affichageColonnes
			this.blocs = blocs
			if (donnees.hasOwnProperty('activiteId')) {
				this.activite.unshift({ id: donnees.activiteId, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'colonne-deplacee' })
			}
			if (this.admin && this.identifiant === donnees.identifiant) {
				this.notification = this.$t('colonneDeplacee')
				const indexDeplacee = donnees.direction === 'gauche' ? colonne - 1 : colonne + 1
				this.$nextTick(() => {
					const menu = document.querySelectorAll('.menu-colonne')[indexDeplacee]
					if (menu) (menu.querySelector('.' + donnees.direction) || menu.querySelector('.bouton'))?.focus()
				})
			} else {
				if (this.modale === 'bloc' && parseInt(this.colonne, 10) === colonne && donnees.direction === 'gauche') {
					this.colonne = colonne - 1
				} else if (this.modale === 'bloc' && parseInt(this.colonne, 10) === colonne && donnees.direction === 'droite') {
					this.colonne = colonne + 1
				} else if (this.modale === 'bloc' && parseInt(this.colonne, 10) === (colonne - 1) && donnees.direction === 'gauche') {
					this.colonne = colonne
				} else if (this.modale === 'bloc' && parseInt(this.colonne, 10) === (colonne + 1) && donnees.direction === 'droite') {
					this.colonne = colonne
				}
			}
			this.chargement = false
		})
	}
}
