import { Row, Col, Spin } from "antd";
import { useEffect, useState } from "react";
import { get } from "@/src/urls";
import TagsSmall from "@/components/etiquetas/tagsSmall";
import DefaultImageProduct from "@/components/etc/imagen/default_image_prod";
import { formatFloat } from "@/src/helpers/formatters";

const DetalleCodigoHeader = ({ idcodigo, size, hideImage, hidePrice }) => {
  const [codigo, setCodigo] = useState(null);

  useEffect(() => {
  
    fetch(get.detalle_codigo + idcodigo)
      .then((r) => r.json())
      .then((response) => {
        setCodigo(response.data[0]);
      });
  }, []);

  return codigo == null ? (
    <Spin />
  ) : (
    <>
      <div>
        <Row gutter={8} style={{ backgroundColor:"#f1f1f1ff", borderRadius:size == 'small' ? '6px' : '16px', padding:"6px", maxWidth:"900px"}}>
          { hideImage ? <> </> :
          <Col style={{ width: size == 'small' ? "96px" : "232px", paddingLeft: size==='small' ? "8px" : "16px", border:"1px solid #a3a3a3ff", margin:"4px", backgroundColor:"white", borderRadius:"8px" }}>
            <DefaultImageProduct idproduct={idcodigo} width={size == 'small' ? '80px' : '200px'}/>
          </Col>
          }
          <Col style={{ width: "60%", padding:size == 'small' ? '6px' : '16px' }}>
            <Row gutter={16}>
              <Col span={24}>
                <div>
                  <span style={{ fontWeight: "600", fontSize: size == 'small' ? '.7em' : '1.2em' }}>
                    C&oacute;digo:
                  </span>
                  &nbsp;&nbsp;
                  <span
                    style={{
                      fontWeight: "600",
                      fontSize: size == 'small' ? '.9em' : '2em',
                      color: "#000000ff",
                    }}
                  >
                    {codigo.codigo}{" "}
                    <TagsSmall idcodigo={codigo.idcodigo} readOnly={"1"} />{" "}
                  </span>
                </div>
              </Col>

              <Col span={24} style={{paddingTop: size=="small" ? "8px" : "16px"}}>
                <div>
                  <span style={{ fontWeight: "600", fontSize: size == 'small' ? '.8em' : '1.1em' }}>
                    Descripci&oacute;n:
                  </span>
                  &nbsp;&nbsp;
                  <span
                    style={{
                      fontWeight: "600",
                      fontSize: size == 'small' ? '.85em' : '1.3em',
                      color: "#02005e",
                    }}
                  >
                    <i>{codigo.descripcion}</i>
                  </span>{" "}
                </div>
              </Col>
            </Row>

            { hidePrice ? <></> :
              <Row style={{paddingTop:size=="small" ? "8px" : "16px"}}>
              <Col span={24}>
                <div>
                  <span style={{ fontWeight: "600", fontSize: size == 'small' ? '.8em' : '1.1em'  }}>
                    Precio:
                  </span>
                  &nbsp;&nbsp;
                  <span
                    style={{
                      fontWeight: "600",
                      fontSize: size == 'small' ? '.8em' : '1.3em' ,
                      color: "#02005e",
                    }}
                  >
                    <i>$&nbsp;{formatFloat(codigo.precio)}</i>
                  </span>{" "}
                </div>
              </Col>
            </Row>}

          </Col>
        </Row>
      </div>
    </>
  );
};

export default DetalleCodigoHeader;
