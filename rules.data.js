var rules = {
  rules: {
    artwork: {
      '.indexOn': 'created',
      $id: {
        '.read': or(
          "!data.exists()",
          "root.child('drafts/' + $id).exists()",
          "root.child('published/' + $id).exists()",
          "auth !== null && (auth.uid === data.child('owner').val() || auth.uid === data.child('originalOwner').val())"
        ),
        '.write': and(
          "auth !== null",
          or(
            "!data.exists() && auth.uid === newData.child('owner').val()",
            and(
              "data.exists() && newData.exists()",
              "auth.uid === data.child('owner').val() || auth.uid === data.child('originalOwner').val() || auth.token.admin === true",
              "auth.uid === newData.child('owner').val() || auth.uid === newData.child('originalOwner').val() || auth.token.admin === true"
            ),
            and(
              "data.exists() && newData.val() === null",
              "auth.uid === data.child('owner').val() || auth.uid === data.child('originalOwner').val() || auth.token.admin === true"
            )
          )
        ),
        forks: {
          $fid: {
            '.write': or(
              "!data.exists() && newData.val() === null",
              and(
                "root.child('artwork/' + $id).exists()",
                or(
                  "root.child('drafts/' + $id).exists()",
                  "root.child('published/' + $id).exists()"
                ),
                or(
                  "auth.uid === newData.parent().parent().parent().child($fid + '/owner').val()",
                  "newData.parent().parent().parent().child($fid).val() === null"
                )
              )
            )
          }
        }
      }
    },
    auth: {
      $id: {
        '.read': true
      }
    },
    chats: {
      $id: {
        '.read': and(
          "auth !== null",
          or(
            "!data.exists()",
            "auth.uid === root.child('artwork/' + $id + '/owner').val()",
            "auth.uid === root.child('artwork/' + $id + '/originalOwner').val()"
          )
        ),
        '.write': and(
          "auth !== null",
          or(
            "auth.uid === root.child('artwork/' + $id + '/owner').val()",
            "auth.uid === root.child('artwork/' + $id + '/originalOwner').val()"
          )
        )
      }
    },
    drafts: {
      '.read': true,
      $id: {
        '.write': and(
          "auth !== null",
          or(
            "auth.uid === root.child('artwork/' + $id + '/owner').val()",
            "auth.uid === newData.parent().parent().child('artwork/' + $id + '/owner').val()",
            "newData.parent().parent().child('artwork/' + $id).val() === null",
            "auth.token.admin === true"
          )
        )
      }
    },
    files: {
      $id: {
        '.read': true,
        '.write': and(
          "auth !== null",
          or(
            "!data.exists() && newData.child('references').val() === 1",
            and(
              "data.exists()",
              "newData.child('references').isNumber()",
              "newData.child('references').val() > 0",
              or(
                "newData.child('references').val() === data.child('references').val() + 1",
                "newData.child('references').val() === data.child('references').val() - 1"
              )
            ),
            and(
              "newData.val() === null",
              or(
                "!data.exists()",
                "data.child('references').val() === 1"
              )
            )
          )
        )
      }
    },
    frames: {
      $id: {
        '.read': or(
          "!data.exists()",
          "root.child('drafts/' + data.child('artwork').val()).exists()",
          "root.child('published/' + data.child('artwork').val()).exists()",
          and(
            "auth !== null",
            or(
              "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/owner').val()",
              "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/originalOwner').val()"
            )
          )
        ),
        '.write': and(
          "auth !== null",
          or(
            "!data.exists() && newData.val() === null",
            and(
              "!data.exists() && newData.exists()",
              or(
                and(
                  "!root.child('artwork/' + newData.child('artwork').val()).exists()",
                  "auth.uid === newData.parent().parent().child('artwork/' + newData.child('artwork').val() + '/owner').val()"
                ),
                "auth.uid === root.child('artwork/' + newData.child('artwork').val() + '/owner').val()",
                "auth.token.admin === true"
              )
            ),
            and(
              "data.exists() && newData.exists()",
              "data.child('artwork').val() === newData.child('artwork').val()"
            ),
            and(
              "data.exists() && newData.val() === null",
              or(
                "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/owner').val()",
                "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/originalOwner').val()",
                "auth.token.admin === true"
              )
            )
          )
        )
      }
    },
    i18n: {
      $id: {
        '.read': or(
          "!data.exists()",
          "root.child('drafts/' + data.child('artwork').val()).exists()",
          "root.child('published/' + data.child('artwork').val()).exists()",
          and(
            "auth !== null",
            or(
              "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/owner').val()",
              "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/originalOwner').val()"
            )
          )
        ),
        '.write': and(
          "auth !== null",
          or(
            "!data.exists() && newData.val() === null",
            and(
              "!data.exists() && newData.exists()",
              or(
                and(
                  "!root.child('artwork/' + newData.child('artwork').val()).exists()",
                  "auth.uid === newData.parent().parent().child('artwork/' + newData.child('artwork').val() + '/owner').val()"
                ),
                "auth.uid === root.child('artwork/' + newData.child('artwork').val() + '/owner').val()",
                "auth.token.admin === true"
              )
            ),
            and(
              "data.exists() && newData.exists()",
              "data.child('artwork').val() === newData.child('artwork').val()"
            ),
            and(
              "data.exists() && newData.val() === null",
              or(
                "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/owner').val()",
                "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/originalOwner').val()",
                "auth.token.admin === true"
              )
            )
          )
        )
      }
    },
    messages: {
      '.indexOn': 'created',
      $id: {
        ".read": and(
          "auth !== null",
          or(
            "!data.exists()",
            "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/owner').val()",
            "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/originalOwner').val()"
          )
        ),
        ".write": and(
          "auth !== null",
          or(
            // create
            and(
              "!data.exists() && newData.exists()",
              or(
                "auth.uid === root.child('artwork/' + newData.child('artwork').val() + '/owner').val()",
                "auth.uid === root.child('artwork/' + newData.child('artwork').val() + '/originalOwner').val()"
              )
            ),
            // delete
            and(
              "data.exists() && newData.val() === null",
              or(
                "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/owner').val()",
                "auth.uid === root.child('artwork/' + data.child('artwork').val() + '/originalOwner').val()"
              )
            )
          )
        ),
        read: {
          '.write': and(
            "auth !== null",
            "auth.uid === data.parent().child('to').val()"
          )
        }
      }
    },
    profiles: {
      $id: {
        '.read': true,
        '.write': "auth !== null && auth.uid === $id",
        artwork: {
          $aid: {
            '.write': and(
              "auth !== null",
              or(
                "auth.uid === newData.parent().parent().parent().parent().child('artwork/' + $aid + '/owner').val()",
                "newData.parent().parent().parent().parent().child('artwork/' + $aid).val() === null"
              )
            )
          }
        }
      }
    },
    published: {
      '.read': true,
      $id: {
        '.write': and(
          "auth !== null",
          or(
            "auth.uid === root.child('artwork/' + $id + '/owner').val()",
            "auth.uid === newData.parent().parent().child('artwork/' + $id + '/owner').val()",
            "newData.parent().parent().child('artwork/' + $id).val() === null"
          )
        )
      }
    },
    search: {
      '.read': true,
      $id: {
        $aid: {
          '.write': and(
            "auth !== null",
            or(
              "auth.uid === root.child('artwork/' + $aid + '/owner').val()",
              "auth.uid === newData.parent().parent().parent().child('artwork/' + $aid + '/owner').val()",
              "auth.token.admin === true"
            )
          )
        }
      }
    },
    settings: {
      '.read': true
    },
    tags: {
      '.read': true
    },
    users: {
      $id: {
        '.read': "auth !== null && auth.uid === $id",
        '.write': "auth !== null && auth.uid === $id",
        artwork: {
          $aid: {
            '.write': "newData.parent().parent().parent().parent().child('artwork/' + $aid).val() === null"
          }
        }
      }
    }
  }
}

console.log(JSON.stringify(rules, null, 2))

function and () {
  return `(${Array.from(arguments).join(') && (')})`
}

function or () {
  return `(${Array.from(arguments).join(') || (')})`
}
